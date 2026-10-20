import { NewspaperIcon } from "lucide-react";
import type { NoutateEntry } from "@/lib/noutati";
import { noutateCover } from "@/lib/noutati";
import { cn } from "@/lib/utils";

const thumbClassName =
  "size-[60px] shrink-0 overflow-hidden rounded-md border border-border/60 bg-muted";

type NoutateListThumbnailProps = {
  entry: Pick<NoutateEntry, "imagine_coperta" | "galerie">;
  className?: string;
};

export function NoutateListThumbnail({ entry, className }: NoutateListThumbnailProps) {
  const url = noutateCover(entry)?.trim();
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
      <NewspaperIcon className="size-6 opacity-70" strokeWidth={1.75} />
    </div>
  );
}
