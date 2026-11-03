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
  experimental: {
    optimizePackageImports: ["lucide-react", "gsap", "@gsap/react", "lenis"],
  },
  images: {
    /** Cache CDN / browser pentru variantele optimizate (Hostinger + R2). */
    minimumCacheTTL: 60 * 60 * 24 * 31,
    /**
     * Doar WebP: AVIF se codează mult mai lent pe serverul Hostinger (până la ~2s la
     * prima cerere per variantă) și CDN-ul hcdn nu cache-uiește `/_next/image`.
     */
    formats: ["image/webp"],
    /** Hero poster LCP — quality 68; restul site-ului folosește 75. */
    qualities: [68, 75],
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
