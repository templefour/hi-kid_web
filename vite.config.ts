import { resolve } from 'path'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative paths so the built site works from any folder or sub-path.
  base: './',
  resolve: {
    alias: { '@': resolve(__dirname, 'src') }
  },
  plugins: [react()],
  // Fixed port: the desktop app (Tauri) loads the dev server from here.
  server: { port: 5173, strictPort: true },
  clearScreen: false,
  // Keep every voice clip as its own file instead of inlining short ones into the script.
  build: { assetsInlineLimit: 0 },
  test: {
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts']
  }
})
