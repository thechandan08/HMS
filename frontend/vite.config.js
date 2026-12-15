import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development, /api calls are forwarded to the Node backend, so the browser sees
// one origin and the secure refresh-token cookie works without any CORS trouble.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'https://hms-sepia-ten.vercel.app/', changeOrigin: true },
    },
  },
});
