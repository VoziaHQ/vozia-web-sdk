/**
 * Vozia Web SDK - Public API
 *
 * ============================================================
 * FROZEN API SURFACE - CHANGES HERE ARE BREAKING CHANGES
 * ============================================================
 *
 * If it's not exported from this file, it's not public.
 * Think twice before adding anything here.
 */

// === TYPES ===
export type {
  // Config
  VoziaConfig,
  VoziaUser,
  // Data
  Message,
  Session,
  Status,
  StatusType,
  // Errors
  AgentError,
  AgentErrorCode,
  // Events
  AgentEventMap,
  AgentEventType,
  // Widget
  WidgetConfig,
  WidgetPosition,
  WidgetTheme,
} from "./types"

// === CLASSES ===
export { VoziaAgent } from "./VoziaAgent"
export { VoziaWidget } from "./widget/VoziaWidget"
