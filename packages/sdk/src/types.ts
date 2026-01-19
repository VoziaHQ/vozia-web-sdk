/**
 * Vozia Web SDK - Public Types
 *
 * IMPORTANT: This file defines the PUBLIC API surface.
 * Any changes here are breaking changes.
 */

// === CONFIGURATION ===

export interface VoziaConfig {
  /** API key for authentication (required) */
  apiKey: string
  /** Agent ID to connect to (required) */
  agentId: string
  /** Base URL for API requests (optional, defaults to Vozia API) */
  baseUrl?: string
  /** Session ID to resume an existing session (optional) */
  sessionId?: string
  /** End-user information (optional) */
  user?: VoziaUser
}

export interface VoziaUser {
  id?: string
  name?: string
  email?: string
}

// === MESSAGES ===

export interface Message {
  id: string
  role: "user" | "agent"
  content: string
  timestamp: number
}

// === SESSION ===

export interface Session {
  id: string
  agentId: string
  createdAt: number
}

// === STATUS ===

export type StatusType =
  | "connecting"
  | "ready"
  | "thinking"
  | "responding"
  | "disconnected"
  | "error"

export interface Status {
  type: StatusType
  message?: string
}

// === ERRORS ===

export type AgentErrorCode =
  | "NETWORK_ERROR"
  | "AUTH_ERROR"
  | "INVALID_CONFIG"
  | "SESSION_ERROR"
  | "RATE_LIMITED"
  | "SERVER_ERROR"
  | "UNKNOWN_ERROR"

export interface AgentError {
  code: AgentErrorCode
  message: string
  details?: unknown
}

// === EVENTS ===

export type AgentEventMap = {
  message: Message
  token: string
  status: Status
  error: AgentError
  session: Session
}

export type AgentEventType = keyof AgentEventMap

// === WIDGET ===

export type WidgetPosition = "bottom-right" | "bottom-left"
export type WidgetTheme = "light" | "dark" | "auto"

export interface WidgetConfig {
  /** Position of the floating button */
  position?: WidgetPosition
  /** Color theme */
  theme?: WidgetTheme
  /** Custom accent color (hex) */
  accentColor?: string
  /** Initial greeting message */
  greeting?: string
  /** Placeholder text for input */
  placeholder?: string
  /** Custom button icon (SVG string) */
  buttonIcon?: string
  /** Z-index for the widget */
  zIndex?: number
}
