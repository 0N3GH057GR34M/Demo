/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Absolute base URL of the Main API. Leave unset to use the Vite dev proxy. */
  readonly VITE_API_BASE_URL?: string;
}
