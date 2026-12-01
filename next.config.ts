import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Public media bucket (avatars), e.g. https://quested-media.s3.gra.io.cloud.ovh.net (OVH only serves
// anonymous reads on the bucket subdomain, not on the path-style URL).
// Read at build time, so S3_PUBLIC_URL must be set as a build variable too.
const mediaUrl = process.env.S3_PUBLIC_URL ? new URL(process.env.S3_PUBLIC_URL) : null;

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  experimental: {
    serverActions: {
      // Avatar uploads are capped at 5MB before compression; leave some
      // headroom for multipart/form-data overhead on top of that.
      bodySizeLimit: "6mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.igdb.com",
      },
      {
        protocol: "https",
        hostname: "cdn.discordapp.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "media.rawg.io",
      },
      {
        protocol: "https",
        hostname: "cdn.akamai.steamstatic.com",
      },
      {
        protocol: "https",
        hostname: "steamcdn-a.akamaihd.net",
      },
      // Avatars uploaded before the move to S3; drop once they have been copied over.
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      ...(mediaUrl
        ? [
            {
              protocol: mediaUrl.protocol.replace(":", "") as "http" | "https",
              hostname: mediaUrl.hostname,
              port: mediaUrl.port,
              pathname: `${mediaUrl.pathname.replace(/\/+$/, "")}/**`,
            },
          ]
        : []),
    ],
  },
};

export default withNextIntl(nextConfig);
