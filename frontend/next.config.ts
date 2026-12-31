import type { NextConfig } from 'next';

// The browser only ever talks to this app (same origin). Next forwards /api/* to the
// backend, so there is no CORS to configure and the backend URL stays in one place.
const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:3000';

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${BACKEND_URL}/:path*` }];
  },
};

export default nextConfig;
