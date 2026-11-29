import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// W trybie dev API idzie przez proxy na kontener `api` (bez CORS).
// Adres backendu w kontenerze: VITE_API_PROXY (domyślnie lokalny kontener api).
const apiTarget = process.env.VITE_API_PROXY ?? 'http://api:8080';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: { '/api': { target: apiTarget, changeOrigin: true } },
  },
});
