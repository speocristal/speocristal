import type { LucideIcon } from "lucide-react";
import { CameraIcon, ClipboardListIcon, CompassIcon, MapPinIcon, MountainIcon } from "lucide-react";
import type { RaportTuraEntry } from "@/lib/rapoarte-tura";
import { raportTuraListThumbnailUrl } from "@/lib/rapoarte-tura";
import { cn } from "@/lib/utils";

const FALLBACK_ICONS: LucideIcon[] = [
  MountainIcon,
];

const thumbClassName =
  "size-11 shrink-0 overflow-hidden rounded-md border border-border/60 bg-muted sm:size-12";

type RaportTuraListThumbnailProps = {
  entry: RaportTuraEntry;
  className?: string;
};

export function RaportTuraListThumbnail({ entry, className }: RaportTuraListThumbnailProps) {
  const url = raportTuraListThumbnailUrl(entry);
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- previzualizare R2
      <img
        src={url}
        alt=""
        className={cn(thumbClassName, "object-cover", className)}
        loading="lazy"
        decoding="async"
      />
    );
  }

  return (
    <div
      className={cn(
        thumbClassName,
        "flex items-center justify-center text-muted-foreground",
        className,
      )}
      aria-hidden
    >
      <MountainIcon className="size-5 opacity-70" strokeWidth={1.75} />
    </div>
  );
}
