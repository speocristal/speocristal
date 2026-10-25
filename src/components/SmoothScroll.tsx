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

/** Pe rutele „native scroll” (/, noutăți, peșteri, admin) nu încarcă Lenis/GSAP deloc. */
export function SmoothScroll({ children }: SmoothScrollProps) {
  const pathname = usePathname();
  if (prefersNativeScroll(pathname)) {
    return children;
  }

  return <LenisSmoothScroll>{children}</LenisSmoothScroll>;
}
