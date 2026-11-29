/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['api.waqi.info', 'tile.openstreetmap.org'],
  },
  env: {
    NEXT_PUBLIC_APP_NAME: 'VāyuGuard',
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=()' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
