import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";
import { randomUUID } from "node:crypto";

// A fresh revision per build makes the precached /offline page refresh on deploy.
const offlineRevision = randomUUID();

const withSerwist = withSerwistInit({
  swSrc: "app/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV !== "production",

  globPublicPatterns: ["icon-192.png", "icon-512.png"],
  additionalPrecacheEntries: [{ url: "/offline", revision: offlineRevision }],
});

const nextConfig: NextConfig = {
  devIndicators: false,
  compiler: {
    removeConsole: { exclude: ["error", "warn"] },
  },
  serverExternalPackages: ["@sparticuz/chromium", "puppeteer-core"],
  outputFileTracingIncludes: {
    "/**": ["./public/fonts/**/*.ttf", "./public/logo.png"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "xwmylkzgnjuehhaxcmik.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  experimental: {
    // Client Router Cache: without this, every dynamic page (all pages here use
    // Supabase cookies) is re-fetched on EVERY navigation and shows loading.tsx.
    // Mutations call revalidatePath(), which also clears this client cache.
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default withSerwist(nextConfig);
