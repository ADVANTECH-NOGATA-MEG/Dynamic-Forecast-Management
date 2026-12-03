import { defineConfig } from 'vite';

export default defineConfig({
  root: process.cwd(),
  esbuild: {
    jsx: 'automatic'
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    headers: {
      'Service-Worker-Allowed': '/'
    }
  }
});
