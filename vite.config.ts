import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { host: '0.0.0.0' },
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('three') || id.includes('@react-three')) return 'three-scene'
          if (id.includes('lucide-react')) return 'interface-icons'
          if (id.includes('react-dom') || id.includes('/react/')) return 'react-core'
          return 'vendor'
        },
      },
    },
  },
})
