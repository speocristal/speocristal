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
