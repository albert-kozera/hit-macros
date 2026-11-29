import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In dev mode the API goes through a proxy to the `api` container (no CORS).
// Backend address in the container: VITE_API_PROXY (defaults to the local api container).
const apiTarget = process.env.VITE_API_PROXY ?? 'http://api:8080';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    // Host names used inside the compose network (e2e tests reach the dev server as web-dev).
    allowedHosts: ['web-dev', 'localhost', '127.0.0.1'],
    // Bind mounts from Windows do not deliver file-change events; poll so edits are picked up.
    watch: { usePolling: true, interval: 300 },
    proxy: { '/api': { target: apiTarget, changeOrigin: true } },
  },
});
