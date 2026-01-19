import { useEffect, useRef, useState } from "react"
import { VoziaAgent, VoziaWidget } from "@vozia/web-sdk"
import type { Message, Status } from "@vozia/web-sdk"

/**
 * Vozia Web SDK Example
 *
 * This example demonstrates both:
 * 1. Headless usage - Building your own UI with SDK events
 * 2. Widget usage - Drop-in floating chat bubble
 *
 * To use, set your API key and Agent ID in the .env file:
 * VITE_VOZIA_API_KEY=pk_xxx
 * VITE_VOZIA_AGENT_ID=agent_xxx
 */

// Configuration (replace with your actual credentials or use .env)
const API_KEY = import.meta.env.VITE_VOZIA_API_KEY || "pk_demo"
const AGENT_ID = import.meta.env.VITE_VOZIA_AGENT_ID || "agent_demo"
const BASE_URL = import.meta.env.VITE_VOZIA_BASE_URL || "http://192.168.1.151:8901"

export default function App() {
  const [mode, setMode] = useState<"headless" | "widget">("headless")

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-xl font-semibold text-gray-900">
            Vozia Web SDK Example
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Production-ready starter template
          </p>
        </div>
      </header>

      {/* Mode Toggle */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setMode("headless")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              mode === "headless"
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            Headless (Custom UI)
          </button>
          <button
            onClick={() => setMode("widget")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              mode === "widget"
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            Widget (Drop-in)
          </button>
        </div>

        {mode === "headless" ? (
          <HeadlessExample />
        ) : (
          <WidgetExample />
        )}
      </div>
    </div>
  )
}

/**
 * Headless Example
 *
 * Shows how to build your own chat UI using SDK events.
 * You own the state, SDK just emits events.
 */
function HeadlessExample() {
  const agentRef = useRef<VoziaAgent | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [streamingContent, setStreamingContent] = useState("")
  const [status, setStatus] = useState<Status["type"]>("connecting")
  const [input, setInput] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Create agent instance
    const agent = new VoziaAgent({
      apiKey: API_KEY,
      agentId: AGENT_ID,
      baseUrl: BASE_URL,
    })
    agentRef.current = agent

    // Subscribe to events
    const unsubs = [
      agent.on("message", (msg) => {
        if (msg.role === "agent") {
          setStreamingContent("") // Clear streaming when complete
        }
        setMessages((prev) => [...prev, msg])
      }),
      agent.on("token", (token) => {
        setStreamingContent((prev) => prev + token)
      }),
      agent.on("status", (s) => {
        setStatus(s.type)
      }),
      agent.on("error", (err) => {
        console.error("[Vozia Error]", err)
      }),
    ]

    // Cleanup
    return () => {
      unsubs.forEach((unsub) => unsub())
      agent.destroy()
    }
  }, [])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, streamingContent])

  const handleSend = () => {
    if (!input.trim() || !agentRef.current) return
    agentRef.current.send(input)
    setInput("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Status Bar */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-2">
        <div
          className={`w-2 h-2 rounded-full ${
            status === "ready"
              ? "bg-green-500"
              : status === "error"
              ? "bg-red-500"
              : "bg-yellow-500"
          }`}
        />
        <span className="text-sm text-gray-600 capitalize">{status}</span>
      </div>

      {/* Messages */}
      <div className="h-96 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !streamingContent && (
          <div className="text-center text-gray-400 py-12">
            <p className="text-lg font-medium">Start a conversation</p>
            <p className="text-sm">Send a message to begin</p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] px-4 py-2 rounded-2xl ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-br-sm"
                  : "bg-gray-100 text-gray-900 rounded-bl-sm"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {/* Streaming content */}
        {streamingContent && (
          <div className="flex justify-start">
            <div className="max-w-[80%] px-4 py-2 rounded-2xl bg-gray-100 text-gray-900 rounded-bl-sm">
              {streamingContent}
            </div>
          </div>
        )}

        {/* Typing indicator */}
        {status === "thinking" && !streamingContent && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl bg-gray-100 rounded-bl-sm flex gap-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          disabled={status !== "ready" && status !== "responding"}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || (status !== "ready" && status !== "responding")}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Send
        </button>
      </div>
    </div>
  )
}

/**
 * Widget Example
 *
 * Shows how to use the drop-in widget.
 * Just mount it and you're done.
 */
function WidgetExample() {
  const agentRef = useRef<VoziaAgent | null>(null)
  const widgetRef = useRef<VoziaWidget | null>(null)
  const [mounted, setMounted] = useState(false)

  const mountWidget = () => {
    if (mounted) return

    // Create agent
    const agent = new VoziaAgent({
      apiKey: API_KEY,
      agentId: AGENT_ID,
      baseUrl: BASE_URL,
    })
    agentRef.current = agent

    // Create and mount widget
    const widget = new VoziaWidget(agent, {
      position: "bottom-right",
      theme: "light",
      greeting: "Hi! How can I help you today?",
    })
    widgetRef.current = widget

    setMounted(true)
  }

  const unmountWidget = () => {
    if (!mounted) return

    widgetRef.current?.destroy()
    agentRef.current?.destroy()
    widgetRef.current = null
    agentRef.current = null

    setMounted(false)
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      widgetRef.current?.destroy()
      agentRef.current?.destroy()
    }
  }, [])

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center">
      <h2 className="text-lg font-semibold text-gray-900 mb-2">
        Widget Mode
      </h2>
      <p className="text-gray-500 mb-6">
        Click the button below to mount the floating chat widget.
        <br />
        It will appear in the bottom-right corner.
      </p>

      <div className="flex justify-center gap-3">
        <button
          onClick={mountWidget}
          disabled={mounted}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Mount Widget
        </button>
        <button
          onClick={unmountWidget}
          disabled={!mounted}
          className="px-6 py-3 bg-white text-gray-700 border border-gray-200 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Unmount Widget
        </button>
      </div>

      {mounted && (
        <p className="mt-6 text-sm text-green-600">
          Widget mounted! Look at the bottom-right corner.
        </p>
      )}

      {/* Code example */}
      <div className="mt-8 text-left">
        <h3 className="text-sm font-medium text-gray-700 mb-2">
          Usage Code:
        </h3>
        <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm overflow-x-auto">
{`import { VoziaAgent, VoziaWidget } from "@vozia/web-sdk"

const agent = new VoziaAgent({
  apiKey: "pk_xxx",
  agentId: "agent_xxx"
})

const widget = new VoziaWidget(agent, {
  position: "bottom-right",
  theme: "light"
})

// Open/close programmatically
widget.open()
widget.close()

// Clean up
widget.destroy()
agent.destroy()`}
        </pre>
      </div>
    </div>
  )
}
