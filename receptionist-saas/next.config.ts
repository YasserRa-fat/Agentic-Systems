import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // postgres.js must run in the Node.js runtime, not the Edge runtime
  serverExternalPackages: ['postgres'],
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
  async headers() {
    return [
      {
        // Chat widget pages are embedded in client iframes — must allow framing
        source: '/chat/:slug*',
        headers: [
          { key: 'X-Frame-Options', value: 'ALLOWALL' },
          { key: 'Content-Security-Policy', value: 'frame-ancestors *' },
        ],
      },
    ]
  },
}

export default nextConfig
