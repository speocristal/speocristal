let mediaHost = null;
try {
  if (process.env.NEXT_PUBLIC_MEDIA_URL) {
    mediaHost = new URL(process.env.NEXT_PUBLIC_MEDIA_URL).hostname;
  }
} catch {
  mediaHost = null;
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  images: {
    /** Cache CDN / browser pentru variantele optimizate (Hostinger + R2). */
    minimumCacheTTL: 60 * 60 * 24 * 31,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/photo-*",
      },
      ...(mediaHost
        ? [
            {
              protocol: "https",
              hostname: mediaHost,
              pathname: "/**",
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
