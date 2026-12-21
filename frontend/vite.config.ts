import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The API runs separately (dotnet run --project E-commerce.api). Everything under /api is
// proxied so the browser sees one origin and no CORS configuration is needed.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://127.0.0.1:5080', changeOrigin: true },
      '/health': { target: 'http://127.0.0.1:5080', changeOrigin: true },
    },
  },
})
