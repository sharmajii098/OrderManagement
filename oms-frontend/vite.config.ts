import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',
  },
  server: {
    port: 5173,
    proxy: {
      '/auth': { target: 'http://oms.local', changeOrigin: true },
      '/orders': { target: 'http://oms.local', changeOrigin: true },
      '/users': { target: 'http://oms.local', changeOrigin: true },
      '/webhook': { target: 'http://oms.local', changeOrigin: true },
      '/audit': { target: 'http://oms.local', changeOrigin: true },
      '/ws-notifications': {
        target: 'http://oms.local',
        changeOrigin: true,
        ws: true,
      },
    },
  },
})
