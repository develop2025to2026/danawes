import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    // Keep bundles small for low-end hardware (i5-6500, integrated graphics).
    chunkSizeWarningLimit: 700,
  },
})
