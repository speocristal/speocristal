"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { prefersNativeScroll } from "@/lib/native-scroll-paths";

const LenisSmoothScroll = dynamic(
  () => import("./LenisSmoothScroll").then((m) => m.LenisSmoothScroll),
  { ssr: false },
);

type SmoothScrollProps = {
  children: ReactNode;
};

/**
 * Pe rutele „native scroll” (/, noutăți, peșteri, admin) nu încarcă Lenis/GSAP deloc.
 * Lenis (`root`) se atașează pe window, deci stă lângă pagină, nu în jurul ei: fiind
 * `ssr: false`, dacă ar înveli `children` toată pagina s-ar randa doar în browser.
 */
export function SmoothScroll({ children }: SmoothScrollProps) {
  const pathname = usePathname();

  return (
    <>
      {children}
      {prefersNativeScroll(pathname) ? null : <LenisSmoothScroll />}
    </>
  );
}
