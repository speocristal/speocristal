import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type CardProps = ComponentProps<"article">;

export function Card({ className, ...props }: CardProps) {
  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl bg-paper-50 shadow-card",
        className,
      )}
      {...props}
    />
  );
}
