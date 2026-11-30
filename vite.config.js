import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

export default defineConfig({
  root: 'src',
  envDir: import.meta.dirname,
  publicDir: '../public',
  plugins: [tailwindcss()],
  server: {
    proxy: {
      '/api': process.env.TECHORA_API_URL || 'http://127.0.0.1:5001',
    },
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        home: resolve(import.meta.dirname, 'src/index.html'),
        products: resolve(import.meta.dirname, 'src/products.html'),
        productDetails: resolve(import.meta.dirname, 'src/product-details.html'),
        comparison: resolve(import.meta.dirname, 'src/comparison.html'),
        favorites: resolve(import.meta.dirname, 'src/favorites.html'),
        login: resolve(import.meta.dirname, 'src/login.html'),
        register: resolve(import.meta.dirname, 'src/register.html'),
        otp: resolve(import.meta.dirname, 'src/otp.html'),
      },
    },
  },
});
