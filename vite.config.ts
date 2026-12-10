import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {VitePWA} from 'vite-plugin-pwa';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'robots.txt'],
        manifest: {
          name: 'Resonance — Lossless Audio Studio',
          short_name: 'Resonance',
          description: 'High-fidelity lossless audio streaming player, discovery feed, live queue manager, and track metadata studio.',
          start_url: '/',
          display: 'standalone',
          background_color: '#131317',
          theme_color: '#131317',
          orientation: 'portrait-primary',
          scope: '/',
          icons: [
            {
              src: '/icons/icon-72x72.png',
              sizes: '72x72',
              type: 'image/png',
              purpose: 'any maskable'
            },
            {
              src: '/icons/icon-96x96.png',
              sizes: '96x96',
              type: 'image/png',
              purpose: 'any maskable'
            },
            {
              src: '/icons/icon-128x128.png',
              sizes: '128x128',
              type: 'image/png',
              purpose: 'any maskable'
            },
            {
              src: '/icons/icon-144x144.png',
              sizes: '144x144',
              type: 'image/png',
              purpose: 'any maskable'
            },
            {
              src: '/icons/icon-152x152.png',
              sizes: '152x152',
              type: 'image/png',
              purpose: 'any maskable'
            },
            {
              src: '/icons/icon-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any maskable'
            },
            {
              src: '/icons/icon-384x384.png',
              sizes: '384x384',
              type: 'image/png',
              purpose: 'any maskable'
            },
            {
              src: '/icons/icon-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable'
            }
          ],
          categories: ['music', 'audio', 'entertainment'],
          shortcuts: [
            {
              name: 'Home',
              short_name: 'Home',
              description: 'Open discovery feed',
              url: '/?tab=home',
              icons: [{ src: '/icons/home-96x96.png', sizes: '96x96' }]
            },
            {
              name: 'Now Playing',
              short_name: 'Playing',
              description: 'Open full-screen player',
              url: '/?tab=playing',
              icons: [{ src: '/icons/playing-96x96.png', sizes: '96x96' }]
            },
            {
              name: 'Library',
              short_name: 'Library',
              description: 'Open your library',
              url: '/?tab=library',
              icons: [{ src: '/icons/library-96x96.png', sizes: '96x96' }]
            }
          ],
          prefer_related_applications: false
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365
                },
                cacheableResponse: {statuses: [0, 200]}
              }
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365
                },
                cacheableResponse: {statuses: [0, 200]}
              }
            },
            {
              urlPattern: /^https:\/\/lh3\.googleusercontent\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'artwork-cache',
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 * 30
                },
                cacheableResponse: {statuses: [0, 200]}
              }
            }
          ]
        }
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        '@ui': path.resolve(__dirname, 'src/ui'),
        '@ui/primitives': path.resolve(__dirname, 'src/ui/primitives'),
        '@ui/compounds': path.resolve(__dirname, 'src/ui/compounds'),
        '@ui/layout': path.resolve(__dirname, 'src/ui/layout'),
        '@components': path.resolve(__dirname, 'src/components'),
        '@screens': path.resolve(__dirname, 'src/screens'),
        '@store': path.resolve(__dirname, 'src/store'),
        '@store/slices': path.resolve(__dirname, 'src/store/slices'),
        '@store/selectors': path.resolve(__dirname, 'src/store/selectors'),
        '@hooks': path.resolve(__dirname, 'src/hooks'),
        '@context': path.resolve(__dirname, 'src/context'),
        '@repositories': path.resolve(__dirname, 'src/repositories'),
        '@schemas': path.resolve(__dirname, 'src/schemas'),
        '@migrations': path.resolve(__dirname, 'src/migrations'),
        '@audio': path.resolve(__dirname, 'src/audio'),
        '@services': path.resolve(__dirname, 'src/services'),
        '@data': path.resolve(__dirname, 'src/data'),
        '@mocks': path.resolve(__dirname, 'src/mocks'),
        '@types': path.resolve(__dirname, 'src/types'),
        '@utils': path.resolve(__dirname, 'src/utils'),
        '@styles': path.resolve(__dirname, 'src/styles'),
        '@test': path.resolve(__dirname, 'src/test'),
        '@e2e': path.resolve(__dirname, 'src/e2e'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
