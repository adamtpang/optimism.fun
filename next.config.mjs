export const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline' https://us.i.posthog.com https://us-assets.i.posthog.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://unpkg.com",
  "font-src 'self' data:",
  "connect-src 'self' https://us.i.posthog.com https://us-assets.i.posthog.com https://vitals.vercel-insights.com wss://us.i.posthog.com",
  "worker-src 'self' blob:",
  "media-src 'self' blob:",
  "manifest-src 'self'",
  'upgrade-insecure-requests',
].join('; ')

export const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=()',
  },
]

/**
 * One rewrite per query key: a request to `source` carrying a non-empty value
 * for any of `keys` is served by `destination`, query string intact.
 */
function queryRewrite(source, destination, keys) {
  return keys.map((key) => ({ source, has: [{ type: 'query', key }], destination }))
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return {
      // Query-driven views. The bare pages are prerendered; only a request
      // that carries a filter reaches a per-request render. beforeFiles is
      // required because the bare page already matches on the filesystem.
      beforeFiles: [
        ...queryRewrite('/media', '/media/filtered', ['problem', 'source']),
        ...queryRewrite('/discoveries', '/discoveries/filtered', ['problem', 'risk']),
        ...queryRewrite('/quests', '/quests/filtered', ['card']),
        ...queryRewrite('/where', '/where/filtered', ['card', 'quest']),
        {
          source: '/founders',
          has: [{ type: 'query', key: 'sort', value: 'contribution' }],
          destination: '/founders/by-contribution',
        },
        {
          source: '/companies',
          has: [{ type: 'query', key: 'sort', value: 'contribution' }],
          destination: '/companies/by-contribution',
        },
      ],
      // Proxy PostHog through our own domain so ad blockers that filter by
      // hostname (posthog.com) don't block analytics/session-recording
      // requests. See providers.tsx: api_host points at /ingest.
      afterFiles: [
        {
          source: '/ingest/static/:path*',
          destination: 'https://us-assets.i.posthog.com/static/:path*',
        },
        {
          source: '/ingest/:path*',
          destination: 'https://us.i.posthog.com/:path*',
        },
        {
          source: '/ingest/decide',
          destination: 'https://us.i.posthog.com/decide',
        },
      ],
    }
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  skipTrailingSlashRedirect: true,
  // /demand and /underserved prerender from live public APIs (NIH RePORTER is
  // serialized to about one call a second), which can pass the default 60s on
  // a cold data cache. They used to render per request; now they prerender.
  staticPageGenerationTimeout: 180,
}

export default nextConfig
