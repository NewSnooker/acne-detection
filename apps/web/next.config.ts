import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "100mb",
    },
  },
  // หน้าความรู้เดิม (/knowledge) ย้ายไปเป็นหน้าดูแลผิว — ลิงก์เก่ายังใช้ได้
  async redirects() {
    return [
      { source: "/knowledge", destination: "/skincare", permanent: false },
    ];
  },
  transpilePackages: ["next-auth", "@auth/prisma-adapter"],
};

export default nextConfig;
