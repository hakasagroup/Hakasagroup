import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  async redirects() {
    return [
      {
        source: "/layanan/pendaftaran-merek",
        destination: "/layanan/daftar-merek",
        permanent: true,
      },
      {
        source: "/layanan/sanggahan-oposisi",
        destination: "/layanan/sanggahan-merek",
        permanent: true,
      },
      {
        source: "/layanan/hak-cipta",
        destination: "/layanan/daftar-hak-cipta",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
