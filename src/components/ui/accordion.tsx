"use client";

import type { ComponentProps, ReactNode } from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { cn, resolveClassName } from "@/lib/utils";

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4 shrink-0 transition-transform duration-200", className)}
    >
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

export function AccordionRoot({
  className,
  ...props
}: ComponentProps<typeof BaseAccordion.Root>) {
  return (
    <BaseAccordion.Root
      className={(state) =>
        cn("flex w-full flex-col gap-3", resolveClassName(className, state))
      }
      {...props}
    />
  );
}

export function AccordionItem({
  className,
  ...props
}: ComponentProps<typeof BaseAccordion.Item>) {
  return (
    <BaseAccordion.Item
      className={(state) =>
        cn(
          "overflow-hidden rounded-2xl border border-ink-900/8 bg-paper-50 shadow-card",
          resolveClassName(className, state),
        )
      }
      {...props}
    />
  );
}

export function AccordionHeader({
  className,
  ...props
}: ComponentProps<typeof BaseAccordion.Header>) {
  return (
    <BaseAccordion.Header
      className={(state) => cn("flex", resolveClassName(className, state))}
      {...props}
    />
  );
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof BaseAccordion.Trigger>) {
  return (
    <BaseAccordion.Trigger
      className={(state) =>
        cn(
          "flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-ink-900",
          "transition-colors hover:bg-paper-100",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-inset",
          state.open && "bg-paper-100 [&_svg]:rotate-180",
          resolveClassName(className, state),
        )
      }
      {...props}
    >
      {children}
      <ChevronIcon />
    </BaseAccordion.Trigger>
  );
}

export function AccordionPanel({
  className,
  children,
  ...props
}: ComponentProps<typeof BaseAccordion.Panel>) {
  return (
    <BaseAccordion.Panel
      className={(state) =>
        cn(
          "h-[var(--accordion-panel-height)] overflow-hidden transition-[height] duration-200 ease-out",
          resolveClassName(className, state),
        )
      }
      {...props}
    >
      <div className="px-5 pb-5 pt-0 text-sm leading-7 text-ink-600">
        {children}
      </div>
    </BaseAccordion.Panel>
  );
}

export type AccordionEntry = {
  value?: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
};

export type AccordionProps = Omit<
  ComponentProps<typeof BaseAccordion.Root>,
  "children"
> & {
  items: AccordionEntry[];
};

export function Accordion({ items, ...props }: AccordionProps) {
  return (
    <AccordionRoot {...props}>
      {items.map((item, index) => (
        <AccordionItem
          key={item.value ?? index}
          value={item.value ?? String(index)}
          disabled={item.disabled}
        >
          <AccordionHeader>
            <AccordionTrigger>{item.title}</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>{item.content}</AccordionPanel>
        </AccordionItem>
      ))}
    </AccordionRoot>
  );
}

export const AccordionParts = {
  Root: AccordionRoot,
  Item: AccordionItem,
  Header: AccordionHeader,
  Trigger: AccordionTrigger,
  Panel: AccordionPanel,
};
