import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/footballers',
        destination: '/footballers-and-sports-professionals',
        permanent: true,
      },
      {
        source: '/review',
        destination: '/book-review',
        permanent: true,
      },
      {
        source: '/book',
        destination: '/book-review',
        permanent: true,
      },
      {
        // Some booking links end in U+2060, sometimes followed by U+FFFC.
        // Match only these UTF-8 suffixes, including mixed-case percent escapes.
        source: '/book-review(%[Ee]2%81%[Aa]0(?:%[Ee][Ff]%[Bb][Ff]%[Bb][Cc])?)',
        destination: '/book-review',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
