"use client";

import type { ComponentProps } from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cn, resolveClassName } from "@/lib/utils";

export function TabsRoot({
  className,
  ...props
}: ComponentProps<typeof BaseTabs.Root>) {
  return (
    <BaseTabs.Root
      className={(state) => cn("flex flex-col gap-8", resolveClassName(className, state))}
      {...props}
    />
  );
}

export function TabsList({
  className,
  ...props
}: ComponentProps<typeof BaseTabs.List>) {
  return (
    <BaseTabs.List
      className={(state) =>
        cn(
          "flex flex-wrap gap-2 rounded-full border border-ink-900/8 bg-paper-50 p-1.5",
          resolveClassName(className, state),
        )
      }
      {...props}
    />
  );
}

export function TabsTab({
  className,
  ...props
}: ComponentProps<typeof BaseTabs.Tab>) {
  return (
    <BaseTabs.Tab
      className={(state) =>
        cn(
          "rounded-full px-4 py-2 text-sm font-medium text-ink-600 transition-colors",
          "hover:text-ink-900",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900",
          state.active && "bg-ink-900 text-paper-50",
          resolveClassName(className, state),
        )
      }
      {...props}
    />
  );
}

export function TabsPanel({
  className,
  ...props
}: ComponentProps<typeof BaseTabs.Panel>) {
  return (
    <BaseTabs.Panel
      className={(state) => cn("outline-none", resolveClassName(className, state))}
      {...props}
    />
  );
}

export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Tab: TabsTab,
  Panel: TabsPanel,
};
