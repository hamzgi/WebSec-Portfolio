/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
