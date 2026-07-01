import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate', // Auto-update pour la PWA
      // Désactiver en développement
      injectRegister: process.env.NODE_ENV === 'production' ? 'auto' : false,
      workbox: {
        skipWaiting: true, // ✅ Applique automatiquement les nouvelles versions
        clientsClaim: true, // ✅ Prend le contrôle immédiatement
        cleanupOutdatedCaches: true, // ✅ Nettoie les anciens caches
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,jpg,jpeg}'],
        // Stratégie de mise à jour ultra-agressive
        navigateFallback: null, // Évite les conflits de cache
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 an
              }
            }
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp)$/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'images-cache'
            }
          }
        ]
      },
      includeAssets: ['favicon.ico', 'icon-192x192.png', 'icon-512x512.png'],
      manifest: {
        name: 'FestiRisque - Réduction des risques',
        short_name: 'FestiRisque',
        description: 'Application d\'information pour une consommation à moindre risque',
        id: 'festirisque-pwa',
        version: '2.3.97',
        theme_color: '#5D69E3',
        background_color: '#1E1E2E',
        display: 'standalone',
        display_override: ['standalone', 'minimal-ui'],
        orientation: 'portrait-primary',
        lang: 'fr',
        scope: '/',
        start_url: '/',
        categories: ['health', 'education', 'medical'],
        prefer_related_applications: false,
        icons: [
          {
            src: '/favicon.ico',
            sizes: '48x48',
            type: 'image/x-icon'
          },
          {
            src: '/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable'
          },
          {
            src: '/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      }
    })
  ],
  server: {
    host: '0.0.0.0',
    port: 3000,
    // Désactiver le rechargement automatique intempestif
    hmr: {
      overlay: false
    },
    // Éviter les rechargements complets
    middlewareMode: false
  },
  build: {
    // **DÉSACTIVATION COMPLÈTE DU CODE SPLITTING POUR ÉVITER LES PROBLÈMES MOBILE**
    rollupOptions: {
      output: {
        // Tout dans un seul fichier JS pour mobile
        manualChunks: undefined,
        // Désactiver la séparation des vendors
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name.endsWith('.css')) {
            return 'assets/css/[name]-[hash].css';
          }
          return 'assets/[name]-[hash].[ext]';
        }
      }
    },
    // Optimisations pour mobile
    target: ['es2015', 'safari11'],
    minify: 'terser',
    terserOptions: {
      compress: {
        // Optimisations pour Safari mobile
        drop_console: false, // Garder les console.log pour debug
        drop_debugger: true,
        pure_funcs: ['console.debug'],
        passes: 2
      },
      mangle: {
        safari10: true // Support Safari mobile
      },
      format: {
        safari10: true
      }
    },
    // Réduire la taille des chunks pour mobile
    chunkSizeWarningLimit: 1000,
    // Désactiver les source maps pour mobile
    sourcemap: false
  },
  define: {
    // Variable pour détecter si on est en mode mobile
    __MOBILE_BUILD__: JSON.stringify(process.env.MOBILE_BUILD === 'true')
  }
})
