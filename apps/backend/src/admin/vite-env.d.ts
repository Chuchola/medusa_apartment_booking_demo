/// <reference types="vite/client" />

// Defined by apps/dashboard/vite.config.mts: the backend's origin. The
// dashboard runs on its own port, so API calls need the full URL.
declare const __BACKEND_URL__: string | undefined
