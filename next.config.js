/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.vanschaik.com",
      },
      {
        protocol: "https",
        hostname: "yawzyxemueicufgcvxan.supabase.co",
      },
      {
        protocol: "https",
        hostname: "us-east-1.storage.xata.sh",
      },
      {
        protocol: "https",
        hostname: "us-east-1.xata.sh",
      },
    ],
  },
};

module.exports = nextConfig;
