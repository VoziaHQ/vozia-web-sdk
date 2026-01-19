/**
 * VoziaAgent - Main SDK Class
 *
 * Stateless, event-driven agent client.
 * Emits events, consumer stores data.
 */

import { EventEmitter } from "./events"
import { sendMessageStream } from "./transport"
import type {
  VoziaConfig,
  Session,
  Message,
  AgentError,
  AgentEventMap,
  AgentEventType,
} from "./types"

const DEFAULT_BASE_URL = "https://vsa.renbostudios.com"

/**
 * Validate configuration
 */
function validateConfig(config: VoziaConfig): void {
  if (!config.apiKey) {
    throw new Error("[Vozia] apiKey is required")
  }
  if (!config.agentId) {
    throw new Error("[Vozia] agentId is required")
  }
}

/**
 * VoziaAgent
 *
 * Instance-based agent client. Create one per agent connection.
 *
 * @example
 * ```typescript
 * const agent = new VoziaAgent({
 *   apiKey: "pk_xxx",
 *   agentId: "agent_xxx"
 * })
 *
 * agent.on("message", (msg) => console.log(msg))
 * agent.on("token", (chunk) => console.log(chunk))
 * agent.on("status", ({ type }) => console.log(type))
 * agent.on("error", (err) => console.error(err))
 *
 * agent.send("Hello!")
 * ```
 */
export class VoziaAgent extends EventEmitter {
  private config: VoziaConfig
  private session: Session | null = null
  private destroyed = false
  private pendingMessage: Promise<void> | null = null

  constructor(config: VoziaConfig) {
    super()
    validateConfig(config)

    this.config = {
      ...config,
      baseUrl: config.baseUrl || DEFAULT_BASE_URL,
    }

    // If sessionId provided, use it
    if (config.sessionId) {
      this.session = {
        id: config.sessionId,
        agentId: config.agentId,
        createdAt: Date.now(),
      }
    }

    // Ready immediately - session will be created on first message
    // Use setTimeout to allow event listeners to be attached first
    setTimeout(() => {
      if (!this.destroyed) {
        this.emitStatus("ready")
      }
    }, 0)
  }

  /**
   * Subscribe to an event
   */
  override on<K extends AgentEventType>(
    event: K,
    handler: (data: AgentEventMap[K]) => void
  ): () => void {
    return super.on(event, handler)
  }

  /**
   * Send a message to the agent
   *
   * Messages are queued if a previous message is still streaming.
   */
  send(text: string): void {
    if (this.destroyed) {
      this.emitError("SESSION_ERROR", "Agent has been destroyed")
      return
    }

    if (!text.trim()) {
      return
    }

    // Queue message if one is in progress
    const sendMessage = async (): Promise<void> => {
      // Emit user message immediately
      const userMessage: Message = {
        id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        role: "user",
        content: text,
        timestamp: Date.now(),
      }
      this.emit("message", userMessage)

      // Update status
      this.emitStatus("thinking")

      try {
        await sendMessageStream(
          {
            baseUrl: this.config.baseUrl!,
            apiKey: this.config.apiKey,
            agentId: this.config.agentId,
            sessionId: this.session?.id,
          },
          text,
          {
            onToken: (token) => {
              this.emitStatus("responding")
              this.emit("token", token)
            },
            onThinking: (message) => {
              this.emitStatus("thinking", message)
            },
            onComplete: (msg) => {
              // Update session if we received a new sessionId
              if (msg.sessionId && (!this.session || this.session.id !== msg.sessionId)) {
                this.session = {
                  id: msg.sessionId,
                  agentId: this.config.agentId,
                  createdAt: Date.now(),
                }
                this.emit("session", this.session)
              }

              const agentMessage: Message = {
                id: msg.id,
                role: "agent",
                content: msg.content,
                timestamp: Date.now(),
              }
              this.emit("message", agentMessage)
              this.emitStatus("ready")
            },
            onError: (error) => {
              this.emit("error", error)
              this.emitStatus("error", error.message)
            },
          }
        )
      } catch (err) {
        const error = err as AgentError
        this.emit("error", error)
        this.emitStatus("error", error.message)
      }
    }

    // Chain messages to prevent overlap
    if (this.pendingMessage) {
      this.pendingMessage = this.pendingMessage.then(() => sendMessage())
    } else {
      this.pendingMessage = sendMessage()
    }

    this.pendingMessage.finally(() => {
      this.pendingMessage = null
    })
  }

  /**
   * Destroy the agent and clean up resources
   */
  destroy(): void {
    this.destroyed = true
    this.session = null
    this.pendingMessage = null
    this.emitStatus("disconnected")
    this.removeAllListeners()
  }

  /**
   * Get the current session (if any)
   */
  getSession(): Session | null {
    return this.session
  }

  /**
   * Check if agent is ready to send messages
   */
  isReady(): boolean {
    return !this.destroyed
  }

  /**
   * Emit status event
   */
  private emitStatus(
    type: "connecting" | "ready" | "thinking" | "responding" | "disconnected" | "error",
    message?: string
  ): void {
    this.emit("status", { type, message })
  }

  /**
   * Emit error event
   */
  private emitError(code: AgentError["code"], message: string): void {
    this.emit("error", { code, message })
  }
}
