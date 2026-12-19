import tailwindcss from '@tailwindcss/vite'

const ground = '#fdf8f8'

export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/content', 'nuxt-auth-utils', '@vite-pwa/nuxt', 'nuxt-studio'],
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

  content: {
    // Node's built-in SQLite: no native build step, and content tables stay out of the Prisma database.
    experimental: { sqliteConnector: 'native' },
  },

  runtimeConfig: {
    // Marker file touched by the backup job after a good dump (NUXT_BACKUP_MARKER); empty: not reported.
    backupMarker: '',
    session: {
      maxAge: 60 * 60 * 24 * 30,
    },
  },

  // The old progress tab became the portfolio.
  routeRules: { '/progress': { redirect: '/portfolio' } },
  compatibilityDate: '2026-12-01',

  vite: {
    plugins: [tailwindcss()],
  },

  hooks: {
    // The course is private. Nuxt Content prerenders its SQL dumps into public files, which would
    // skip the session check (and, built without a session, would hold a 401 page instead of data).
    // Served by the server handler instead, behind server/middleware/api-session.ts.
    'nitro:config'(config) {
      for (const [route, rule] of Object.entries(config.routeRules ?? {})) {
        if (route.startsWith('/__nuxt_content/') && route.endsWith('/sql_dump.txt')) rule.prerender = false
      }
    },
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
      // The content editor bundle is for the mentor only and too big to precache.
      globIgnores: ['_studio-app/**'],
      // The module adds a `_payload.json` pattern for prerendered routes; there are none here.
      globStrict: false,
    },
    client: {
      installPrompt: false,
    },
  },

  // Content editor for the mentor (/_studio). Sign-in goes through our own session
  // (server/api/studio/enter.get.ts); commits use NUXT_STUDIO_GIT_GITHUB_TOKEN.
  // The content repository is named by env only, so the public app code stays neutral.
  studio: {
    repository: {
      provider: 'github',
      owner: process.env.STUDIO_REPO_OWNER,
      repo: process.env.STUDIO_REPO_NAME,
      branch: process.env.CONTENT_REPO_BRANCH || 'main',
      private: true,
    },
  },
})
