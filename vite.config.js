import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cpSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

/*
 * Mail handling
 *  - Hostinger / XAMPP: server/php/send-mail.php (PHP + SMTP). Copied into dist/ on build.
 *  - Vercel:            api/send-mail.js (Node function). The PHP files are NOT copied,
 *                       so mail-config.php (SMTP password) is never published there.
 *
 * In dev, form posts to /send-mail.php are forwarded:
 *   default    -> XAMPP Apache: http://localhost/sri-nandana-paradise/server/php/send-mail.php
 *   PHP_TARGET -> any other PHP server, e.g. PHP_TARGET=http://127.0.0.1:8000 (npm run php)
 * Change XAMPP_PATH if the project folder in htdocs has a different name,
 * or APACHE if XAMPP's Apache runs on another port (e.g. http://localhost:8080).
 */
const APACHE = process.env.APACHE || 'http://localhost'
const XAMPP_PATH = process.env.XAMPP_PATH || '/sri-nandana-paradise/server/php'
const PHP_TARGET = process.env.PHP_TARGET

function copyPhpForHostinger() {
  return {
    name: 'copy-php-for-hostinger',
    apply: 'build',
    closeBundle() {
      if (process.env.VERCEL) return // Vercel uses api/send-mail.js instead
      const src = resolve('server/php')
      if (!existsSync(src)) return
      cpSync(src, resolve('dist'), {
        recursive: true,
        filter: (p) => !p.includes('leads') && !p.endsWith('mail-config.example.php'),
      })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), copyPhpForHostinger()],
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
    // two pages: the landing page and the separate thank-you page (/thank-you/)
    rollupOptions: {
      input: {
        main: resolve('index.html'),
        thankyou: resolve('thank-you/index.html'),
      },
    },
  },
})
