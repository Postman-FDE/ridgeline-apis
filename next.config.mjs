/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Astropods runs this as one container: emit a self-contained server.js.
  // Harmless on Vercel, which ignores it.
  output: 'standalone',
  // Keep the sandbox's demo-only folders out of the build output.
  outputFileTracingExcludes: { '*': ['./sdks/**', './demo/**', './passport/**', './postman/**', './docs/**'] },
  // vercel.json applies these at the edge, which does nothing in a container. Same rules,
  // same path globs, enforced by the app so both deploy targets behave identically.
  // Next replaces matching headers rather than appending, so this does not double up.
  headers: async () => [
    {
      source: '/(markets|wallet|promotions|player-limits|bets|geo-compliance|player-profiles|payment-methods|admin)/(.*)',
      headers: [
        { key: 'Cache-Control', value: 'no-store' },
        { key: 'X-Robots-Tag', value: 'noindex' },
      ],
    },
    {
      source: '/(.*)',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'no-referrer' },
      ],
    },
  ],
};

export default nextConfig;
