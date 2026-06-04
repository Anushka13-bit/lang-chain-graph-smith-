import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/upload': {
        target: 'http://localhost:8000',

      },
      '/analyze': {
        target: 'http://localhost:8000',

      },
      '/health': {
        target: 'http://localhost:8000',

      }
    },
  },
})
