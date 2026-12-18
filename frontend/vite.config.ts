import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    // 5173 (padrão do Vite) já é usada por outro programa neste computador.
    port: 5190,
    strictPort: true,
    // O frontend nunca fala com o banco: tudo que começa com /api vai para o backend.
    proxy: {
      // FORMATECA_API só é usado para conferências com um banco de teste separado.
      '/api': { target: process.env.FORMATECA_API ?? 'http://127.0.0.1:8000' },
    },
  },
  css: {
    modules: { localsConvention: 'camelCaseOnly' },
  },
})
