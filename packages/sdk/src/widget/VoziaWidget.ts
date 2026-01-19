/**
 * VoziaWidget - Optional UI Component
 *
 * Consumes VoziaAgent, does NOT own connection logic.
 * Uses Shadow DOM for complete style isolation.
 * Pure vanilla DOM - no React, no framework.
 */

import type { VoziaAgent } from "../VoziaAgent"
import type { Message, WidgetConfig, Status } from "../types"
import { WIDGET_STYLES, ICONS } from "./styles"

const DEFAULT_CONFIG: Required<WidgetConfig> = {
  position: "bottom-right",
  theme: "light",
  accentColor: "#6366f1",
  greeting: "Hi! How can I help you today?",
  placeholder: "Type a message...",
  buttonIcon: ICONS.chat,
  zIndex: 9999,
}

/**
 * VoziaWidget
 *
 * Floating chat widget that wraps a VoziaAgent instance.
 * Manages its own message state (SDK is stateless).
 *
 * @example
 * ```typescript
 * const agent = new VoziaAgent({ apiKey, agentId })
 * const widget = new VoziaWidget(agent, { position: "bottom-right" })
 *
 * widget.open()
 * widget.close()
 * widget.destroy()
 * ```
 */
export class VoziaWidget {
  private agent: VoziaAgent
  private config: Required<WidgetConfig>
  private container: HTMLElement | null = null
  private shadowRoot: ShadowRoot | null = null
  private isOpen = false
  private messages: Message[] = []
  private streamingContent = ""
  private currentStatus: Status["type"] = "connecting"
  private unsubscribers: Array<() => void> = []

  // DOM references
  private panel: HTMLElement | null = null
  private messagesContainer: HTMLElement | null = null
  private input: HTMLTextAreaElement | null = null
  private sendButton: HTMLButtonElement | null = null
  private toggleButton: HTMLButtonElement | null = null
  private statusEl: HTMLElement | null = null

  constructor(agent: VoziaAgent, config: Partial<WidgetConfig> = {}) {
    this.agent = agent
    this.config = { ...DEFAULT_CONFIG, ...config }

    this.mount()
    this.subscribeToEvents()
  }

  /**
   * Open the chat panel
   */
  open(): void {
    if (this.isOpen || !this.panel || !this.toggleButton) return
    this.isOpen = true
    this.panel.classList.add("open")
    this.toggleButton.classList.add("open")
    this.input?.focus()
  }

  /**
   * Close the chat panel
   */
  close(): void {
    if (!this.isOpen || !this.panel || !this.toggleButton) return
    this.isOpen = false
    this.panel.classList.remove("open")
    this.toggleButton.classList.remove("open")
  }

  /**
   * Toggle the chat panel
   */
  toggle(): void {
    if (this.isOpen) {
      this.close()
    } else {
      this.open()
    }
  }

  /**
   * Destroy the widget and clean up
   */
  destroy(): void {
    this.unsubscribers.forEach((unsub) => unsub())
    this.unsubscribers = []
    this.container?.remove()
    this.container = null
    this.shadowRoot = null
  }

  /**
   * Mount the widget to the DOM
   */
  private mount(): void {
    // Create container element
    this.container = document.createElement("div")
    this.container.id = "vozia-widget"

    // Attach shadow DOM
    this.shadowRoot = this.container.attachShadow({ mode: "open" })

    // Apply theme class
    if (this.config.theme === "dark") {
      this.container.classList.add("vozia-dark")
    } else if (this.config.theme === "auto") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
      if (prefersDark) {
        this.container.classList.add("vozia-dark")
      }
    }

    // Inject styles
    const style = document.createElement("style")
    style.textContent = WIDGET_STYLES.replace(
      "--vozia-primary: #6366f1",
      `--vozia-primary: ${this.config.accentColor}`
    ).replace(
      "--vozia-z-index, 9999",
      `--vozia-z-index, ${this.config.zIndex}`
    )
    this.shadowRoot.appendChild(style)

    // Create widget HTML
    const wrapper = document.createElement("div")
    wrapper.className = `vozia-container ${this.config.position}`
    wrapper.innerHTML = this.renderWidget()
    this.shadowRoot.appendChild(wrapper)

    // Cache DOM references
    this.panel = this.shadowRoot.querySelector(".vozia-panel")
    this.messagesContainer = this.shadowRoot.querySelector(".vozia-messages")
    this.input = this.shadowRoot.querySelector(".vozia-input")
    this.sendButton = this.shadowRoot.querySelector(".vozia-send")
    this.toggleButton = this.shadowRoot.querySelector(".vozia-button")
    this.statusEl = this.shadowRoot.querySelector(".vozia-header-status")

    // Bind events
    this.bindEvents()

    // Append to document
    document.body.appendChild(this.container)
  }

  /**
   * Render initial widget HTML
   */
  private renderWidget(): string {
    return `
      <button class="vozia-button" aria-label="Toggle chat">
        <svg class="chat-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/>
        </svg>
        <svg class="close-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
        </svg>
      </button>

      <div class="vozia-panel">
        <div class="vozia-header">
          <div class="vozia-header-avatar">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2a2 2 0 012 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 017 7h1a1 1 0 011 1v3a1 1 0 01-1 1h-1v1a2 2 0 01-2 2H5a2 2 0 01-2-2v-1H2a1 1 0 01-1-1v-3a1 1 0 011-1h1a7 7 0 017-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 012-2M7.5 13A1.5 1.5 0 006 14.5a1.5 1.5 0 001.5 1.5A1.5 1.5 0 009 14.5 1.5 1.5 0 007.5 13m9 0a1.5 1.5 0 00-1.5 1.5 1.5 1.5 0 001.5 1.5 1.5 1.5 0 001.5-1.5 1.5 1.5 0 00-1.5-1.5M8 18h8v2H8v-2z"/>
            </svg>
          </div>
          <div class="vozia-header-info">
            <div class="vozia-header-title">Vozia Assistant</div>
            <div class="vozia-header-status">Connecting...</div>
          </div>
        </div>

        <div class="vozia-messages">
          <div class="vozia-empty">
            <svg class="vozia-empty-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path fill="currentColor" d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/>
            </svg>
            <div class="vozia-empty-title">${this.escapeHtml(this.config.greeting)}</div>
            <div>Ask me anything!</div>
          </div>
        </div>

        <div class="vozia-input-container">
          <textarea
            class="vozia-input"
            placeholder="${this.escapeHtml(this.config.placeholder)}"
            rows="1"
          ></textarea>
          <button class="vozia-send" aria-label="Send message">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>

        <div class="vozia-powered">
          Powered by <a href="https://vozia.ai" target="_blank" rel="noopener">Vozia</a>
        </div>
      </div>
    `
  }

  /**
   * Bind DOM events
   */
  private bindEvents(): void {
    // Toggle button
    this.toggleButton?.addEventListener("click", () => this.toggle())

    // Send button
    this.sendButton?.addEventListener("click", () => this.handleSend())

    // Input enter key
    this.input?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        this.handleSend()
      }
    })

    // Auto-resize input
    this.input?.addEventListener("input", () => {
      if (this.input) {
        this.input.style.height = "auto"
        this.input.style.height = Math.min(this.input.scrollHeight, 120) + "px"
      }
    })
  }

  /**
   * Subscribe to agent events
   */
  private subscribeToEvents(): void {
    // Message events (both user and agent)
    this.unsubscribers.push(
      this.agent.on("message", (msg) => {
        // Clear streaming content when complete message arrives
        if (msg.role === "agent") {
          this.streamingContent = ""
        }
        this.messages.push(msg)
        this.renderMessages()
      })
    )

    // Token streaming
    this.unsubscribers.push(
      this.agent.on("token", (token) => {
        this.streamingContent += token
        this.renderMessages()
      })
    )

    // Status updates
    this.unsubscribers.push(
      this.agent.on("status", (status) => {
        this.currentStatus = status.type
        this.updateStatus(status)
      })
    )

    // Errors
    this.unsubscribers.push(
      this.agent.on("error", (err) => {
        console.error("[Vozia Widget]", err)
        this.updateStatus({ type: "error", message: err.message })
      })
    )
  }

  /**
   * Handle send button click
   */
  private handleSend(): void {
    if (!this.input) return

    const text = this.input.value.trim()
    if (!text) return

    // Clear input
    this.input.value = ""
    this.input.style.height = "auto"

    // Send to agent
    this.agent.send(text)
  }

  /**
   * Render messages to the container
   */
  private renderMessages(): void {
    if (!this.messagesContainer) return

    // Build messages HTML
    let html = ""

    for (const msg of this.messages) {
      html += `
        <div class="vozia-message ${msg.role}">
          ${this.escapeHtml(msg.content)}
        </div>
      `
    }

    // Add streaming content if present
    if (this.streamingContent) {
      html += `
        <div class="vozia-message agent">
          ${this.escapeHtml(this.streamingContent)}
        </div>
      `
    }

    // Add typing indicator if thinking
    if (this.currentStatus === "thinking" && !this.streamingContent) {
      html += `
        <div class="vozia-message agent vozia-typing">
          <div class="vozia-typing-dot"></div>
          <div class="vozia-typing-dot"></div>
          <div class="vozia-typing-dot"></div>
        </div>
      `
    }

    // Show empty state if no messages
    if (!html) {
      html = `
        <div class="vozia-empty">
          <svg class="vozia-empty-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path fill="currentColor" d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/>
          </svg>
          <div class="vozia-empty-title">${this.escapeHtml(this.config.greeting)}</div>
          <div>Ask me anything!</div>
        </div>
      `
    }

    this.messagesContainer.innerHTML = html

    // Scroll to bottom
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight
  }

  /**
   * Update status display
   */
  private updateStatus(status: Status): void {
    if (!this.statusEl) return

    const statusText: Record<Status["type"], string> = {
      connecting: "Connecting...",
      ready: "Online",
      thinking: "Thinking...",
      responding: "Typing...",
      disconnected: "Offline",
      error: status.message || "Error",
    }

    this.statusEl.textContent = statusText[status.type] || "Online"
  }

  /**
   * Escape HTML to prevent XSS
   */
  private escapeHtml(text: string): string {
    const div = document.createElement("div")
    div.textContent = text
    return div.innerHTML
  }
}
