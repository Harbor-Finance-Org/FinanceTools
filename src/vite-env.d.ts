/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ACCENT_COLOR?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
