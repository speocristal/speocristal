"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type PrefetchOnIntentLinkProps = Omit<ComponentProps<typeof Link>, "prefetch" | "href"> & {
  href: string;
};

/**
 * Link intern care NU prefetch-uiește la încărcarea paginii (viewport), ci doar când
 * utilizatorul arată intenție: hover, atingere sau focus. Folosit pentru butoanele vizibile
 * din hero către rute cu chunk-uri grele (ex. /contact → GSAP/Lenis), ca să nu le descarce
 * degeaba pe mobil în timpul încărcării inițiale.
 */
export function PrefetchOnIntentLink({
  href,
  onPointerEnter,
  onTouchStart,
  onFocus,
  ...props
}: PrefetchOnIntentLinkProps) {
  const router = useRouter();
  const prefetch = () => router.prefetch(href);

  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onPointerEnter={(event) => {
        prefetch();
        onPointerEnter?.(event);
      }}
      onTouchStart={(event) => {
        prefetch();
        onTouchStart?.(event);
      }}
      onFocus={(event) => {
        prefetch();
        onFocus?.(event);
      }}
    />
  );
}
