import tailwindcss from '@tailwindcss/vite'

const ground = '#fdf8f8'

export default defineNuxtConfig({
  modules: ['@nuxt/eslint', 'nuxt-auth-utils', '@vite-pwa/nuxt'],
  devtools: { enabled: true },

  app: {
    head: {
      title: 'Tsubomi',
      htmlAttrs: { lang: 'uk' },
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      meta: [
        { name: 'theme-color', content: ground },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'apple-mobile-web-app-title', content: 'Tsubomi' },
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', href: '/icon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon-180x180.png' },
      ],
    },
  },

  css: ['~/assets/css/tailwind.css'],

  runtimeConfig: {
    session: {
      maxAge: 60 * 60 * 24 * 30,
    },
  },

  compatibilityDate: '2026-12-01',

  vite: {
    plugins: [tailwindcss()],
  },

  eslint: {
    config: {
      stylistic: true,
    },
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Tsubomi',
      short_name: 'Tsubomi',
      lang: 'uk',
      start_url: '/',
      display: 'standalone',
      theme_color: ground,
      background_color: ground,
      icons: [
        { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
        { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    generateSW: {
      // Pages are rendered on the server behind a session, so only static assets are precached.
      navigateFallback: undefined,
      globPatterns: ['**/*.{js,css,woff2,png,svg,ico}'],
    },
    client: {
      installPrompt: false,
    },
  },
})
