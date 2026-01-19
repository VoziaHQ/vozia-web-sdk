/**
 * Typed Event Emitter
 *
 * Framework-agnostic event system for the SDK.
 * Consumers subscribe to events, SDK emits them.
 */

import type { AgentEventMap, AgentEventType } from "./types"

type EventHandler<T> = (data: T) => void
type Unsubscribe = () => void

export class EventEmitter {
  private listeners: Map<string, Set<EventHandler<unknown>>> = new Map()

  /**
   * Subscribe to an event
   * @returns Unsubscribe function
   */
  on<K extends AgentEventType>(
    event: K,
    handler: EventHandler<AgentEventMap[K]>
  ): Unsubscribe {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }

    const handlers = this.listeners.get(event)!
    handlers.add(handler as EventHandler<unknown>)

    return () => {
      handlers.delete(handler as EventHandler<unknown>)
      if (handlers.size === 0) {
        this.listeners.delete(event)
      }
    }
  }

  /**
   * Subscribe to an event (one-time)
   */
  once<K extends AgentEventType>(
    event: K,
    handler: EventHandler<AgentEventMap[K]>
  ): Unsubscribe {
    const unsubscribe = this.on(event, (data) => {
      unsubscribe()
      handler(data)
    })
    return unsubscribe
  }

  /**
   * Emit an event to all subscribers
   */
  protected emit<K extends AgentEventType>(
    event: K,
    data: AgentEventMap[K]
  ): void {
    const handlers = this.listeners.get(event)
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(data)
        } catch (err) {
          console.error(`[Vozia] Error in ${event} handler:`, err)
        }
      })
    }
  }

  /**
   * Remove all listeners
   */
  protected removeAllListeners(): void {
    this.listeners.clear()
  }
}
