/**
 * Vozia Web SDK
 *
 * @packageDocumentation
 *
 * @example
 * ```typescript
 * import { VoziaAgent, VoziaWidget } from "@vozia/web-sdk"
 *
 * // Create agent instance
 * const agent = new VoziaAgent({
 *   apiKey: "pk_xxx",
 *   agentId: "agent_xxx"
 * })
 *
 * // Subscribe to events
 * agent.on("message", (msg) => console.log(msg))
 * agent.on("token", (chunk) => process.stdout.write(chunk))
 * agent.on("status", ({ type }) => console.log("Status:", type))
 * agent.on("error", (err) => console.error(err))
 *
 * // Send messages
 * agent.send("Hello!")
 *
 * // Optional: Mount widget UI
 * const widget = new VoziaWidget(agent, { position: "bottom-right" })
 * widget.open()
 * ```
 */

export * from "./public-api"
