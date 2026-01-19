/**
 * Transport Layer
 *
 * Handles HTTP requests and SSE streaming for the SDK.
 * Stateless - just sends requests and streams responses.
 */

import type { AgentError, AgentErrorCode, Session } from "./types"

const DEFAULT_BASE_URL = "https://vsa.renbostudios.com"
const DEFAULT_TIMEOUT = 30000
const MAX_RETRIES = 3
const RETRY_DELAYS = [1000, 2000, 4000] // Exponential backoff

interface TransportConfig {
  baseUrl: string
  apiKey: string
  agentId: string
  sessionId?: string
}

interface StreamCallbacks {
  onToken: (token: string) => void
  onThinking: (message: string) => void
  onComplete: (message: { id: string; content: string }) => void
  onError: (error: AgentError) => void
}

/**
 * Map HTTP status to error code
 */
function mapHttpError(status: number, message?: string): AgentError {
  const errorMap: Record<number, AgentErrorCode> = {
    400: "INVALID_CONFIG",
    401: "AUTH_ERROR",
    403: "AUTH_ERROR",
    404: "SESSION_ERROR",
    429: "RATE_LIMITED",
    500: "SERVER_ERROR",
    502: "SERVER_ERROR",
    503: "SERVER_ERROR",
  }

  return {
    code: errorMap[status] || "UNKNOWN_ERROR",
    message: message || `HTTP ${status} error`,
  }
}

/**
 * Create transport error
 */
function createError(
  code: AgentErrorCode,
  message: string,
  details?: unknown
): AgentError {
  return { code, message, details }
}

/**
 * HTTP request with retry logic
 */
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries = MAX_RETRIES
): Promise<Response> {
  let lastError: Error | null = null

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT)

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      // Don't retry on client errors (except rate limit)
      if (response.status >= 400 && response.status < 500 && response.status !== 429) {
        return response
      }

      // Retry on rate limit or server errors
      if (response.status === 429 || response.status >= 500) {
        if (attempt < retries - 1) {
          await sleep(RETRY_DELAYS[attempt] || 4000)
          continue
        }
      }

      return response
    } catch (err) {
      lastError = err as Error

      // Don't retry on abort
      if ((err as Error).name === "AbortError") {
        throw createError("NETWORK_ERROR", "Request timeout")
      }

      // Retry on network errors
      if (attempt < retries - 1) {
        await sleep(RETRY_DELAYS[attempt] || 4000)
      }
    }
  }

  throw createError(
    "NETWORK_ERROR",
    lastError?.message || "Network request failed"
  )
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Create a new chat session
 */
export async function createSession(config: TransportConfig): Promise<Session> {
  const url = `${config.baseUrl || DEFAULT_BASE_URL}/api/chat/sessions`

  const response = await fetchWithRetry(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": config.apiKey,
    },
    body: JSON.stringify({
      agentId: config.agentId,
    }),
  })

  if (!response.ok) {
    const text = await response.text().catch(() => "")
    throw mapHttpError(response.status, text)
  }

  const data = await response.json()

  return {
    id: data.session?.id || data.id,
    agentId: config.agentId,
    createdAt: Date.now(),
  }
}

/**
 * Send a message and stream the response via SSE
 */
export async function sendMessageStream(
  config: TransportConfig,
  message: string,
  callbacks: StreamCallbacks
): Promise<void> {
  if (!config.sessionId) {
    throw createError("SESSION_ERROR", "No active session")
  }

  const url = `${config.baseUrl || DEFAULT_BASE_URL}/api/agents/${config.agentId}/sessions/${config.sessionId}/message`

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": config.apiKey,
        Accept: "text/event-stream",
      },
      body: JSON.stringify({
        message,
        stream: true,
      }),
    })

    if (!response.ok) {
      const text = await response.text().catch(() => "")
      callbacks.onError(mapHttpError(response.status, text))
      return
    }

    // Handle SSE stream
    const reader = response.body?.getReader()
    if (!reader) {
      callbacks.onError(createError("NETWORK_ERROR", "No response body"))
      return
    }

    const decoder = new TextDecoder()
    let buffer = ""
    let fullContent = ""
    let messageId = ""

    while (true) {
      const { done, value } = await reader.read()

      if (done) {
        // Stream completed
        if (fullContent) {
          callbacks.onComplete({ id: messageId || generateId(), content: fullContent })
        }
        break
      }

      buffer += decoder.decode(value, { stream: true })

      // Process complete lines
      const lines = buffer.split("\n")
      buffer = lines.pop() || "" // Keep incomplete line in buffer

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6).trim()

          // Handle [DONE] marker
          if (data === "[DONE]") {
            if (fullContent) {
              callbacks.onComplete({ id: messageId || generateId(), content: fullContent })
            }
            return
          }

          try {
            const parsed = JSON.parse(data)

            // Handle different event types
            if (parsed.type === "thinking" && parsed.message) {
              callbacks.onThinking(parsed.message)
            } else if (parsed.type === "token" || parsed.type === "chunk") {
              const token = parsed.content || parsed.token || parsed.text || ""
              if (token) {
                fullContent += token
                callbacks.onToken(token)
              }
            } else if (parsed.type === "complete") {
              messageId = parsed.id || messageId
              fullContent = parsed.content || fullContent
            } else if (parsed.type === "error") {
              callbacks.onError(createError("SERVER_ERROR", parsed.message || "Stream error"))
              return
            } else if (parsed.content || parsed.token || parsed.text) {
              // Direct content without type wrapper
              const token = parsed.content || parsed.token || parsed.text
              fullContent += token
              callbacks.onToken(token)
            }

            if (parsed.id) {
              messageId = parsed.id
            }
          } catch {
            // Ignore JSON parse errors for malformed chunks
          }
        }
      }
    }
  } catch (err) {
    const error = err as Error
    if (error.name === "AbortError") {
      callbacks.onError(createError("NETWORK_ERROR", "Request aborted"))
    } else {
      callbacks.onError(
        createError("NETWORK_ERROR", error.message || "Stream failed")
      )
    }
  }
}

/**
 * Generate a random ID
 */
function generateId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}
