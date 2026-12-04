import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Configuração do Vite: React, Tailwind v4 e alias "@" → src
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: { port: 5173, strictPort: true },
  // Os dados do catálogo (JSON) deixam o pacote grande; é esperado num protótipo
  build: { chunkSizeWarningLimit: 2000 },
})
