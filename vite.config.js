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
    setupFiles: './src/setupTests.js',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx', 'src/__tests__/**', 'src/setupTests.js', 'src/services/fallbackProducts.js']
    }
  }
});
