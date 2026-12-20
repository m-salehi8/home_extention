import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const root = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': resolve(root, './src'),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 41783,
  },
  preview: {
    host: '127.0.0.1',
    port: 41783,
  },
  build: {
    rollupOptions: {
      input: {
        index: resolve(root, 'index.html'),
        newtab: resolve(root, 'newtab.html'),
        popup: resolve(root, 'popup.html'),
        background: resolve(root, 'src/background.ts'),
      },
      output: {
        entryFileNames: (chunk) =>
          chunk.name === 'background' ? 'background.js' : 'assets/[name]-[hash].js',
      },
    },
  },
})
