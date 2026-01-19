/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_VOZIA_API_KEY: string
  readonly VITE_VOZIA_AGENT_ID: string
  readonly VITE_VOZIA_BASE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
