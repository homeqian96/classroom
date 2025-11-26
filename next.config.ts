/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb'
    }
  },
  // 针对 Vercel 部署优化
  poweredByHeader: false,
};

export default nextConfig;
