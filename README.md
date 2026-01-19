# Vozia Web SDK

Embed Vozia AI agents into any website. Framework-agnostic, event-driven, production-ready.

## Packages

| Package | Description |
|---------|-------------|
| [`@vozia/web-sdk`](./packages/sdk) | Core SDK + optional widget |
| [`react-vite-example`](./packages/examples/react-vite) | Production-ready React starter |

## Quick Start

```bash
npm install @vozia/web-sdk
```

```typescript
import { VoziaAgent } from "@vozia/web-sdk"

const agent = new VoziaAgent({
  apiKey: "pk_xxx",
  agentId: "agent_xxx"
})

agent.on("message", (msg) => console.log(msg))
agent.on("token", (chunk) => process.stdout.write(chunk))
agent.send("Hello!")
```

## Development

```bash
# Install dependencies
pnpm install

# Build SDK
pnpm run build

# Run example app
pnpm run dev
```

## Project Structure

```
vozia-web-sdk/
├── packages/
│   ├── sdk/                    # @vozia/web-sdk
│   │   ├── src/
│   │   │   ├── VoziaAgent.ts   # Core agent class
│   │   │   ├── transport.ts    # HTTP + SSE
│   │   │   ├── events.ts       # Event emitter
│   │   │   ├── types.ts        # Public types
│   │   │   ├── public-api.ts   # Frozen API surface
│   │   │   └── widget/         # Optional widget
│   │   └── package.json
│   │
│   └── examples/
│       └── react-vite/         # React starter template
│
└── package.json                # Workspace root
```

## Architecture

- **Stateless SDK** - Emits events, consumer owns state
- **Instance-based** - `new VoziaAgent()`, not singleton
- **Framework-agnostic** - Works with React, Vue, Svelte, vanilla JS
- **Shadow DOM widget** - Complete CSS isolation

## License

MIT
