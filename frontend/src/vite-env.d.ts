/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Base URL of the backend API in production (empty in dev; Vite proxies /api).
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
