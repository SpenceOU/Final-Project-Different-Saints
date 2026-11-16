import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // During local development, /shop-api/... is forwarded to the Shopify store.
    // This avoids browser CORS errors. vercel.json does the same thing in production.
    proxy: {
      '/shop-api': {
        target: 'https://differentsaints.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/shop-api/, '')
      }
    }
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js'
  }
});
