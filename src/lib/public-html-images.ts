import "server-only";

import { isOptimizableMediaImageUrl } from "@/lib/storage-images";

const IMG_TAG_RE = /<img\b([^>]*?)>/gi;
const SRC_ATTR_RE = /\ssrc=(["'])(.*?)\1/i;

/** Imagini din articol — variantă redimensionată + lazy (doar la afișare publică). */
export function optimizeArticolContinutHtml(html: string, maxWidth = 1200) {
  if (!html.includes("<img")) {
    return html;
  }

  return html.replace(IMG_TAG_RE, (tag, attrs: string) => {
    const srcMatch = attrs.match(SRC_ATTR_RE);
    if (!srcMatch) {
      return tag;
    }

    const src = srcMatch[2];
    let nextAttrs = attrs;

    if (isOptimizableMediaImageUrl(src)) {
      const optimized = `/_next/image?url=${encodeURIComponent(src)}&w=${maxWidth}&q=75`;
      nextAttrs = nextAttrs.replace(SRC_ATTR_RE, ` src="${optimized}"`);
    }

    if (!/\sloading=/i.test(nextAttrs)) {
      nextAttrs += ' loading="lazy"';
    }
    if (!/\sdecoding=/i.test(nextAttrs)) {
      nextAttrs += ' decoding="async"';
    }
    if (!/\sfetchpriority=/i.test(nextAttrs)) {
      nextAttrs += ' fetchpriority="low"';
    }
    if (!/\ssizes=/i.test(nextAttrs) && isOptimizableMediaImageUrl(src)) {
      nextAttrs += ' sizes="(max-width: 768px) 100vw, 768px"';
    }

    return `<img${nextAttrs}>`;
  });
}
