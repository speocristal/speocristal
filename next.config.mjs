const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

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
      // Imagini încărcate din admin (Supabase Storage, bucket public).
      ...(supabaseHost
        ? [
            {
              protocol: "https",
              hostname: supabaseHost,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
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
