"use client";

import { InView } from "@/components/ui/in-view";
import {
  PlaceholderImage,
  type PlaceholderImageProps,
  type PlaceholderTone,
} from "@/components/ui/placeholder-image";
import { cn } from "@/lib/utils";

const toneBg: Record<PlaceholderTone, string> = {
  navy: "bg-navy-900",
  forest: "bg-forest-800",
  mist: "bg-paper-200",
  paper: "bg-paper-100",
};

type DeferredPlaceholderImageProps = PlaceholderImageProps & {
  rootMargin?: string;
};

/**
 * PlaceholderImage încărcat doar când e aproape de viewport.
 * Marginea e generoasă (~1–2 ecrane) ca cererea să plece înainte de scroll — la 320px
 * imaginea apărea după ce secțiunea era deja vizibilă.
 */
export function DeferredPlaceholderImage({
  rootMargin = "1200px 0px",
  className,
  tone = "forest",
  ...props
}: DeferredPlaceholderImageProps) {
  return (
    <div className={cn("relative overflow-hidden", toneBg[tone], className)}>
      <InView
        className="absolute inset-0"
        rootMargin={rootMargin}
        placeholder={<div className={cn("absolute inset-0", toneBg[tone])} aria-hidden />}
      >
        <PlaceholderImage
          {...props}
          tone={tone}
          className="absolute inset-0 size-full"
        />
      </InView>
    </div>
  );
}
