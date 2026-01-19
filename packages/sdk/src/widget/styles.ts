/**
 * Widget Styles
 *
 * Embedded CSS for Shadow DOM isolation.
 * No external stylesheets - everything is inlined.
 */

export const WIDGET_STYLES = `
  :host {
    --vozia-primary: #6366f1;
    --vozia-primary-hover: #4f46e5;
    --vozia-bg: #ffffff;
    --vozia-surface: #f9fafb;
    --vozia-border: #e5e7eb;
    --vozia-text: #111827;
    --vozia-text-secondary: #6b7280;
    --vozia-user-bubble: #6366f1;
    --vozia-user-text: #ffffff;
    --vozia-agent-bubble: #f3f4f6;
    --vozia-agent-text: #111827;
    --vozia-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
    --vozia-radius: 12px;
    --vozia-font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

    all: initial;
    font-family: var(--vozia-font);
    font-size: 14px;
    line-height: 1.5;
    color: var(--vozia-text);
  }

  :host(.vozia-dark) {
    --vozia-bg: #1f2937;
    --vozia-surface: #374151;
    --vozia-border: #4b5563;
    --vozia-text: #f9fafb;
    --vozia-text-secondary: #9ca3af;
    --vozia-agent-bubble: #374151;
    --vozia-agent-text: #f9fafb;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  .vozia-container {
    position: fixed;
    z-index: var(--vozia-z-index, 9999);
    font-family: var(--vozia-font);
  }

  .vozia-container.bottom-right {
    bottom: 20px;
    right: 20px;
  }

  .vozia-container.bottom-left {
    bottom: 20px;
    left: 20px;
  }

  /* Floating Button */
  .vozia-button {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: var(--vozia-primary);
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: var(--vozia-shadow);
    transition: transform 0.2s ease, background 0.2s ease;
  }

  .vozia-button:hover {
    background: var(--vozia-primary-hover);
    transform: scale(1.05);
  }

  .vozia-button:active {
    transform: scale(0.95);
  }

  .vozia-button svg {
    width: 24px;
    height: 24px;
    fill: white;
  }

  .vozia-button.open svg.chat-icon {
    display: none;
  }

  .vozia-button.open svg.close-icon {
    display: block;
  }

  .vozia-button:not(.open) svg.chat-icon {
    display: block;
  }

  .vozia-button:not(.open) svg.close-icon {
    display: none;
  }

  /* Chat Panel */
  .vozia-panel {
    position: absolute;
    bottom: 70px;
    width: 380px;
    max-width: calc(100vw - 40px);
    height: 520px;
    max-height: calc(100vh - 120px);
    background: var(--vozia-bg);
    border-radius: var(--vozia-radius);
    box-shadow: var(--vozia-shadow);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    opacity: 0;
    transform: translateY(10px) scale(0.95);
    pointer-events: none;
    transition: opacity 0.2s ease, transform 0.2s ease;
  }

  .vozia-container.bottom-right .vozia-panel {
    right: 0;
  }

  .vozia-container.bottom-left .vozia-panel {
    left: 0;
  }

  .vozia-panel.open {
    opacity: 1;
    transform: translateY(0) scale(1);
    pointer-events: auto;
  }

  /* Header */
  .vozia-header {
    padding: 16px;
    background: var(--vozia-primary);
    color: white;
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .vozia-header-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .vozia-header-avatar svg {
    width: 20px;
    height: 20px;
    fill: white;
  }

  .vozia-header-info {
    flex: 1;
  }

  .vozia-header-title {
    font-weight: 600;
    font-size: 16px;
  }

  .vozia-header-status {
    font-size: 12px;
    opacity: 0.9;
  }

  /* Messages */
  .vozia-messages {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .vozia-message {
    max-width: 85%;
    padding: 10px 14px;
    border-radius: 16px;
    word-wrap: break-word;
    animation: vozia-fade-in 0.2s ease;
  }

  @keyframes vozia-fade-in {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .vozia-message.user {
    align-self: flex-end;
    background: var(--vozia-user-bubble);
    color: var(--vozia-user-text);
    border-bottom-right-radius: 4px;
  }

  .vozia-message.agent {
    align-self: flex-start;
    background: var(--vozia-agent-bubble);
    color: var(--vozia-agent-text);
    border-bottom-left-radius: 4px;
  }

  .vozia-typing {
    display: flex;
    gap: 4px;
    padding: 12px 14px;
  }

  .vozia-typing-dot {
    width: 8px;
    height: 8px;
    background: var(--vozia-text-secondary);
    border-radius: 50%;
    animation: vozia-typing 1.4s infinite ease-in-out both;
  }

  .vozia-typing-dot:nth-child(1) {
    animation-delay: -0.32s;
  }

  .vozia-typing-dot:nth-child(2) {
    animation-delay: -0.16s;
  }

  @keyframes vozia-typing {
    0%, 80%, 100% {
      transform: scale(0.6);
      opacity: 0.5;
    }
    40% {
      transform: scale(1);
      opacity: 1;
    }
  }

  /* Input */
  .vozia-input-container {
    padding: 12px 16px;
    border-top: 1px solid var(--vozia-border);
    display: flex;
    gap: 8px;
    background: var(--vozia-bg);
  }

  .vozia-input {
    flex: 1;
    padding: 10px 14px;
    border: 1px solid var(--vozia-border);
    border-radius: 20px;
    background: var(--vozia-surface);
    color: var(--vozia-text);
    font-family: inherit;
    font-size: 14px;
    outline: none;
    resize: none;
    min-height: 40px;
    max-height: 120px;
  }

  .vozia-input:focus {
    border-color: var(--vozia-primary);
  }

  .vozia-input::placeholder {
    color: var(--vozia-text-secondary);
  }

  .vozia-send {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--vozia-primary);
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s ease, transform 0.1s ease;
    flex-shrink: 0;
  }

  .vozia-send:hover {
    background: var(--vozia-primary-hover);
  }

  .vozia-send:active {
    transform: scale(0.9);
  }

  .vozia-send:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .vozia-send svg {
    width: 18px;
    height: 18px;
    fill: white;
  }

  /* Empty state */
  .vozia-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    padding: 24px;
    text-align: center;
    color: var(--vozia-text-secondary);
  }

  .vozia-empty-icon {
    width: 48px;
    height: 48px;
    margin-bottom: 16px;
    opacity: 0.5;
  }

  .vozia-empty-title {
    font-size: 16px;
    font-weight: 500;
    margin-bottom: 8px;
    color: var(--vozia-text);
  }

  /* Powered by */
  .vozia-powered {
    padding: 8px;
    text-align: center;
    font-size: 11px;
    color: var(--vozia-text-secondary);
    border-top: 1px solid var(--vozia-border);
  }

  .vozia-powered a {
    color: var(--vozia-primary);
    text-decoration: none;
  }

  .vozia-powered a:hover {
    text-decoration: underline;
  }

  /* Scrollbar */
  .vozia-messages::-webkit-scrollbar {
    width: 6px;
  }

  .vozia-messages::-webkit-scrollbar-track {
    background: transparent;
  }

  .vozia-messages::-webkit-scrollbar-thumb {
    background: var(--vozia-border);
    border-radius: 3px;
  }

  .vozia-messages::-webkit-scrollbar-thumb:hover {
    background: var(--vozia-text-secondary);
  }

  /* Mobile responsive */
  @media (max-width: 480px) {
    .vozia-panel {
      width: calc(100vw - 40px);
      height: calc(100vh - 100px);
      bottom: 76px;
    }

    .vozia-container.bottom-right,
    .vozia-container.bottom-left {
      bottom: 16px;
      right: 16px;
      left: auto;
    }
  }
`

export const ICONS = {
  chat: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/><path d="M7 9h10v2H7zm0-3h10v2H7z"/></svg>`,
  close: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`,
  send: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`,
  bot: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2a2 2 0 012 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 017 7h1a1 1 0 011 1v3a1 1 0 01-1 1h-1v1a2 2 0 01-2 2H5a2 2 0 01-2-2v-1H2a1 1 0 01-1-1v-3a1 1 0 011-1h1a7 7 0 017-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 012-2M7.5 13A1.5 1.5 0 006 14.5a1.5 1.5 0 001.5 1.5A1.5 1.5 0 009 14.5 1.5 1.5 0 007.5 13m9 0a1.5 1.5 0 00-1.5 1.5 1.5 1.5 0 001.5 1.5 1.5 1.5 0 001.5-1.5 1.5 1.5 0 00-1.5-1.5M8 18h8v2H8v-2z"/></svg>`,
}
