import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// In dev, Vite can't run PHP, so form posts to /send-mail.php are forwarded:
//   default    -> XAMPP Apache: http://localhost/sri-nandana-paradise/public/send-mail.php
//   PHP_TARGET -> any other PHP server, e.g. PHP_TARGET=http://127.0.0.1:8000 (npm run php)
// Change XAMPP_PATH if the project folder in htdocs has a different name,
// or APACHE if XAMPP's Apache runs on another port (e.g. http://localhost:8080).
const APACHE = process.env.APACHE || 'http://localhost'
const XAMPP_PATH = process.env.XAMPP_PATH || '/sri-nandana-paradise/public'
const PHP_TARGET = process.env.PHP_TARGET

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    proxy: {
      '/send-mail.php': PHP_TARGET
        ? { target: PHP_TARGET, changeOrigin: true }
        : { target: APACHE, changeOrigin: true, rewrite: () => `${XAMPP_PATH}/send-mail.php` },
    },
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
})
