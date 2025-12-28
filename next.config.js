const { hostname } = require("os");

/** @type {import('next').NextConfig} */
const nextConfig = {};

module.exports = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "us-east-1.storage.xata.sh" },
      { protocol: "https", hostname: "us-east-1.xata.sh" },
      { protocol: "https", hostname: "yawzyxemueicufgcvxan.supabase.co" },
    ],
  },
  reactStrictMode: true,
};
