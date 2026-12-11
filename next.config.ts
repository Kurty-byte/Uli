import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Reuse visited dynamic pages for 30s on client navigation (#8); mutations still bust it via revalidatePath.
    staleTimes: {
      dynamic: 30,
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  allowedDevOrigins: [
    "uli.velascokvm.me",
  ],
};

export default nextConfig;
