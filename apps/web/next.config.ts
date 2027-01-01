import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Content-Security-Policy',
            value:
              "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self' https://wa.me",
          },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self), payment=(self)',
          },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
        ],
      },
    ];
  },
  // One address for search engines: send the bare domain to www permanently.
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'abhiyantrisetu.com' }],
        destination: 'https://www.abhiyantrisetu.com/:path*',
        permanent: true,
      },
      // Pages from the previous site, so their Google ranking and old links carry over.
      ...(
        [
          ['/about', '/#how'],
          ['/contact', '/#quote'],
          ['/ai', '/#ai'],
          ['/auth', '/post'],
          ['/jobs', '/join-as-partner'],
          ['/provider-signup', '/join-as-partner'],
          ['/partner', '/join-as-partner'],
          ['/services/home-services', '/services'],
          ['/services/build-renovate', '/greater-noida/home-renovation'],
          ['/services/buy-materials', '/greater-noida/building-materials'],
          ['/services/find-professional', '/greater-noida/architect'],
          ['/services/rent-equipment', '/greater-noida/jcb-equipment-rental'],
        ] as const
      ).map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
};

export default config;
