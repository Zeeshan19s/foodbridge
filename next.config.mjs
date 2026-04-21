/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Allow local uploads and common image CDNs
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'https', hostname: '**' },
    ],
    // Allow unoptimized local images in uploads folder
    unoptimized: true,
  },
  // Suppress known false-positive warnings
  logging: {
    fetches: {
      fullUrl: false,
    },
  },
};

export default nextConfig;
