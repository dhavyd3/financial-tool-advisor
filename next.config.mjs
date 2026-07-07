/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The share-image route uses `next/og` ImageResponse on the Node.js runtime
  // (see documentation/architecture.md) so it can read the swappable repository
  // layer. No special config needed for that here.
};

export default nextConfig;
