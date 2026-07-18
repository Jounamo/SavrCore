import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    // happy-dom ships a working localStorage/Storage out of the box; the
    // jsdom build in this Node version does not expose one (setItem is not a
    // function), which the store tests in Phase 3 rely on.
    environment: 'happy-dom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
})
