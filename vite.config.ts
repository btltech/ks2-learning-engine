import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

/** Fetch the main fonts with the page. Arriving late, they change line lengths and move everything below. */
const preloadMainFonts = {
  name: 'preload-main-fonts',
  transformIndexHtml: {
    order: 'post' as const,
    handler: (_html: string, { bundle }: { bundle?: Record<string, unknown> }) => Object.keys(bundle ?? {})
      .filter((file) => /(fredoka-latin-700|fredoka-latin-600|atkinson-hyperlegible-latin-400|atkinson-hyperlegible-latin-700)-normal.*\.woff2$/.test(file))
      .map((file) => ({
        tag: 'link', injectTo: 'head' as const,
        attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${file}`, crossorigin: '' },
      })),
  },
};

export default defineConfig(({ mode }) => {
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        strictPort: false,
      },
      build: {
        // Code splitting configuration for better performance
        rollupOptions: {
          output: {
            manualChunks: (id) => {
              // Core React libraries
              if (id.includes('node_modules/react') || 
                  id.includes('node_modules/react-dom') || 
                  id.includes('node_modules/react-router')) {
                return 'react-vendor';
              }
              // Firebase - split into auth and firestore for smaller initial load
              if (id.includes('node_modules/firebase')) {
                if (id.includes('/auth')) return 'firebase-auth';
                if (id.includes('/firestore')) return 'firebase-firestore';
                return 'firebase-core';
              }
              // Sentry - only loaded if configured
              if (id.includes('node_modules/@sentry')) {
                return 'sentry';
              }
              // AI/ML libraries - only needed for lessons
              if (id.includes('node_modules/@google/genai')) {
                return 'ai-vendor';
              }
              // UI libraries
              if (id.includes('node_modules/@heroicons') || 
                  id.includes('node_modules/lucide-react') ||
                  id.includes('node_modules/canvas-confetti')) {
                return 'ui-vendor';
              }
              // Large data files
              if (id.includes('/data/nationalCurriculum') ||
                  id.includes('/data/questionBank')) {
                return 'curriculum-data';
              }
              // Subject-specific content chunks
              if (id.includes('/data/') && id.includes('Topics')) {
                const match = id.match(/\/data\/(\w+)Topics/);
                if (match) return match[1].toLowerCase();
              }
            },
          },
        },
        // Increase chunk size warning limit since we have large data files
        chunkSizeWarningLimit: 600,
        // Strip console.* calls in production builds
        minify: 'esbuild',
        terserOptions: undefined,
      },
      esbuild: {
        drop: mode === 'production' ? ['console', 'debugger'] : [],
      },
      plugins: [
        react(),
        preloadMainFonts,
        // Only register the PWA plugin in production builds. During development
        // the service worker would intercept Vite dev client requests and cause
        // precache/no-route issues for dev-only assets (/@vite/client etc). By
        // adding PWA plugin only for production we avoid those errors while
        // keeping PWA for actual builds.
        ...(mode === 'production' ? [VitePWA({
          registerType: 'autoUpdate',
          // Registered in App.tsx after sign-in, so visitors do not download the whole app.
          injectRegister: null,
          workbox: {
            globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
            skipWaiting: true,
            clientsClaim: true,
            // IMPORTANT: do not precache version.json. The VersionService relies on fetching the
            // latest version from the network to detect updates and clear caches.
            // If version.json is precached, iOS/PWA clients can get stuck on stale bundles.
            globIgnores: [
              'email-logo.png',
              'version.json',
              '**/version.json',
              // Opt-in natural voice: load on demand instead of adding ~24MB to every install.
              '**/kokoro.worker-*.js',
              '**/assets/ort-wasm-*',
              // Grown-ups' screens and information pages: kept after first use instead (see below).
              ...['Admin', 'Teacher', 'Parent', 'Curriculum', 'Analytics', 'QuestionQuality', 'CloudBank',
                'LandingPage', 'Privacy', 'Terms', 'Cookie', 'Safeguarding', 'Accessibility', 'HelpCenter', 'ContactPage',
                'GettingStarted', 'HowItWorks', 'InfoPage', 'ChildPrivacy', 'ClearPath'].map((name) => `**/assets/${name}*`),
            ],
            maximumFileSizeToCacheInBytes: 30 * 1024 * 1024, // 30 MB
            // Runtime caching for safe resources only
            // NOTE: Google AI and TTS APIs are NOT cached because they contain API keys in URLs
            runtimeCaching: [
              {
                // File names change with their contents, so a kept copy is never out of date.
                urlPattern: ({ url, sameOrigin }) => sameOrigin && /^\/assets\/.+\.(js|css|woff2)$/.test(url.pathname),
                handler: 'CacheFirst',
                options: { cacheName: 'app-files', expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30 } },
              },
              {
                // Always check the network for the latest version.
                urlPattern: ({ url }) => url.pathname === '/version.json',
                handler: 'NetworkOnly',
              },
              {
                // Cache static assets from CDNs
                urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
                handler: 'CacheFirst',
                options: {
                  cacheName: 'google-fonts-cache',
                  expiration: {
                    maxEntries: 20,
                    maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                  },
                },
              },
            ],
          },
          manifest: {
            name: 'DemiWura KS2 Learning',
            short_name: 'DemiWura',
            description: 'AI-powered learning companion for KS2 students',
            theme_color: '#FFC93C',
            background_color: '#FFF9EC',
            display: 'standalone',
            icons: [
              {
                src: 'pwa-192x192.png',
                sizes: '192x192',
                type: 'image/png'
              },
              {
                src: 'pwa-512x512.png',
                sizes: '512x512',
                type: 'image/png'
              },
              {
                src: 'pwa-512x512.png',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'any maskable'
              }
            ]
          }
        })] : []),
      ],
      define: {},
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: './test/setup.ts',
      }
    };
});
