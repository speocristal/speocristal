import type { ComponentPropsWithoutRef } from "react";
import { ImageIcon, PlayIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const LINK_CLASS =
  "inline-flex min-h-9 items-center gap-2 rounded-full border border-white/40 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:border-white/55 hover:bg-white/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-[13px]";

type ArticleHeroGalleryLinksProps = {
  hasPhotoGallery: boolean;
  hasVideoGallery: boolean;
} & ComponentPropsWithoutRef<"nav">;

export function ArticleHeroGalleryLinks({
  hasPhotoGallery,
  hasVideoGallery,
  className,
  ...navProps
}: ArticleHeroGalleryLinksProps) {
  if (!hasPhotoGallery && !hasVideoGallery) {
    return null;
  }

  return (
    <nav
      {...navProps}
      aria-label="Galerii media"
      className={cn("flex flex-wrap gap-3", className)}
    >
      {hasPhotoGallery ? (
        <a href="#galerie-foto" className={LINK_CLASS}>
          <ImageIcon className="size-3.5 shrink-0 opacity-90" aria-hidden />
          Galerie foto
        </a>
      ) : null}
      {hasVideoGallery ? (
        <a href="#galerie-video" className={LINK_CLASS}>
          <PlayIcon className="size-3.5 shrink-0 opacity-90" aria-hidden />
          Galerie video
        </a>
      ) : null}
    </nav>
  );
}
