import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '^/upload$': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '^/recommend/.*': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '^/auth/.*': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '^/feedback$': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
