// Static site only: there is no Worker code, `pnpm run deploy` builds and uploads public/.
export default {
  worker: {
    name: 'ninggiangboy-com',
    compatibilityDate: '2026-12-29',
    domains: ['ninggiangboy.com'],
  },
}
