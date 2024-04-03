const { hostname } = require("os");

/** @type {import('next').NextConfig} */
const nextConfig = {};

module.exports = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "us-east-1.storage.xata.sh" },
    ],
  },
  reactStrictMode: true,
};
