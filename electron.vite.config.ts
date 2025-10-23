import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin, loadEnv } from 'electron-vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  // Carrega o .env baseado no modo (development ou production)
  const env = loadEnv(mode, process.cwd(), '');

  return {
    main: {
      plugins: [externalizeDepsPlugin()]
    },
    preload: {
      plugins: [externalizeDepsPlugin()]
    },
    renderer: {
      resolve: {
        alias: {
          '@': resolve('src/')
        }
      },
      plugins: [react()],
      // A MÁGICA FINAL: Injeta a variável de ambiente no código do renderer
      define: {
        'import.meta.env.VITE_API_BASE_URL': JSON.stringify(env.VITE_API_BASE_URL)
      }
    }
  }
})