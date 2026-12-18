import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the content editor (Decap CMS) is a static page in public/admin
  async rewrites() {
    return [{ source: '/admin', destination: '/admin/index.html' }];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.jsdelivr.net',
      },
    ],
  },
};

export default nextConfig;
