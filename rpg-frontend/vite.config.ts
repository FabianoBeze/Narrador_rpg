import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path' // Importar path para o alias

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: { // Adicionar a configuração de alias
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      '/auth': {
        target: 'http://localhost:8000', // Seu backend Django
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/auth/, '/auth'),
      },
      '/api': {
        target: 'http://localhost:8000', // Seu backend Django
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api'),
      },
    }
  }
})