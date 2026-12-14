import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Same-origin in dev, so the browser never makes a cross-origin call to Main.
      // Target matches the "http" launch profile; use https://localhost:7089 for "https".
      '/event': {
        target: 'http://localhost:5023',
        changeOrigin: true,
        secure: false,
        followRedirects: true,
      },
    },
  },
});
