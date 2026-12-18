import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  ignores: ['server/generated/**', 'prisma/migrations/**', 'prototypes/**', '.impeccable/**', 'docs/**'],
})
