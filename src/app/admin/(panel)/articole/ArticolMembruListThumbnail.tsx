import { FileTextIcon } from "lucide-react";
import { articolMembruThumbnailUrl, type ArticolMembruEntry } from "@/lib/articol-membru";
import { cn } from "@/lib/utils";

const thumbClassName =
  "size-[60px] shrink-0 overflow-hidden rounded-md border border-border/60 bg-muted";

type ArticolMembruListThumbnailProps = {
  entry: ArticolMembruEntry;
  className?: string;
};

export function ArticolMembruListThumbnail({ entry, className }: ArticolMembruListThumbnailProps) {
  const url = articolMembruThumbnailUrl(entry);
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
      <FileTextIcon className="size-6 opacity-70" strokeWidth={1.75} />
    </div>
  );
}