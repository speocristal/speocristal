import Image from "next/image";
import { isOptimizableMediaImageUrl } from "@/lib/storage-images";
import { cn } from "@/lib/utils";

type PublicStorageImageProps = {
  src: string;
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  loading?: "lazy" | "eager";
};

/** Copertă / thumbnail din Supabase — redimensionare WebP/AVIF prin next/image. Altfel `<img>` simplu. */
export function PublicStorageImage({
  src,
  alt = "",
  className,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  priority,
  loading,
}: PublicStorageImageProps) {
  const optimizable = isOptimizableMediaImageUrl(src);

  if (optimizable) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        quality={75}
        priority={priority}
        loading={priority ? undefined : (loading ?? "lazy")}
        fetchPriority={priority ? "high" : "auto"}
        className={cn("object-cover", className)}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- URL extern, fără optimizare
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : (loading ?? "lazy")}
      fetchPriority={priority ? "high" : undefined}
      className={cn("size-full object-cover", className)}
    />
  );
}
