import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  esbuild: {
    jsx: 'automatic',
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:8787'
    },
    headers: {
      'Service-Worker-Allowed': '/'
    }
  },
  preview: {
    port: 5173,
    strictPort: true
  },
  build: {
    // The original (pre-recreation) production bundle lives in dist/; rebuilds go here.
    outDir: process.env.BUILD_OUT_DIR || 'dist-rebuild',
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-charts': ['recharts'],
          'vendor-xlsx': ['xlsx'],
          'vendor-supabase': ['@supabase/supabase-js'],
        }
      }
    },
    // PWA 优化：生成更好的缓存策略
    // Use Vite's built-in minifier so production builds do not depend on an
    // optional terser package being installed in the deployment environment.
    minify: 'esbuild'
  }
})
