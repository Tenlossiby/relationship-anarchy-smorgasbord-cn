import type { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
  // Preserve loopback origins (127.0.0.1 and localhost have distinct storage).
  skipProxyUrlNormalize: true,
  async headers() {
    return [{ source: '/:path*', headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }] }];
  },
  outputFileTracingRoot: path.resolve(__dirname),
};

export default nextConfig;
