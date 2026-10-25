"use client";

import dynamic from "next/dynamic";

export const HomePageEffects = dynamic(
  () => import("./HomePageEffects").then((m) => m.HomePageEffects),
  { ssr: false },
);

export const LazyNewArticleNotice = dynamic(
  () => import("@/app/_components/NewArticleNotice").then((m) => m.NewArticleNotice),
  { ssr: false },
);
