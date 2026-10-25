"use client";

import type { ComponentProps } from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { cn, resolveClassName } from "@/lib/utils";

export function DialogRoot(props: ComponentProps<typeof BaseDialog.Root>) {
  return <BaseDialog.Root {...props} />;
}

export function DialogTrigger({
  className,
  ...props
}: ComponentProps<typeof BaseDialog.Trigger>) {
  return (
    <BaseDialog.Trigger
      className={(state) =>
        cn(
          "rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900",
          resolveClassName(className, state),
        )
      }
      {...props}
    />
  );
}

export function DialogPortal(
  props: ComponentProps<typeof BaseDialog.Portal>,
) {
  return <BaseDialog.Portal {...props} />;
}

export function DialogBackdrop({
  className,
  ...props
}: ComponentProps<typeof BaseDialog.Backdrop>) {
  return (
    <BaseDialog.Backdrop
      className={(state) =>
        cn(
          "fixed inset-0 z-overlay bg-navy-900/70 backdrop-blur-sm transition-opacity duration-200",
          "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
          resolveClassName(className, state),
        )
      }
      {...props}
    />
  );
}

export function DialogPopup({
  className,
  ...props
}: ComponentProps<typeof BaseDialog.Popup>) {
  return (
    <BaseDialog.Popup
      className={(state) =>
        cn(
          "fixed top-1/2 left-1/2 z-modal w-[calc(100%-1.5rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2",
          "rounded-2xl border border-ink-900/8 bg-paper-50 p-4 text-ink-900 shadow-float",
          "outline-none transition-all duration-200",
          "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
          "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
          "focus-visible:ring-2 focus-visible:ring-ink-900",
          resolveClassName(className, state),
        )
      }
      {...props}
    />
  );
}

export function DialogTitle({
  className,
  ...props
}: ComponentProps<typeof BaseDialog.Title>) {
  return (
    <BaseDialog.Title
      className={(state) =>
        cn("font-display text-xl italic text-ink-900", resolveClassName(className, state))
      }
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof BaseDialog.Description>) {
  return (
    <BaseDialog.Description
      className={(state) =>
        cn("text-sm leading-6 text-ink-600", resolveClassName(className, state))
      }
      {...props}
    />
  );
}

export function DialogClose({
  className,
  ...props
}: ComponentProps<typeof BaseDialog.Close>) {
  return (
    <BaseDialog.Close
      className={(state) =>
        cn(
          "inline-flex size-10 items-center justify-center rounded-full",
          "border border-ink-900/10 bg-paper-100 text-ink-900",
          "transition-colors hover:bg-paper-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900",
          resolveClassName(className, state),
        )
      }
      {...props}
    />
  );
}

export const Dialog = {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Portal: DialogPortal,
  Backdrop: DialogBackdrop,
  Popup: DialogPopup,
  Title: DialogTitle,
  Description: DialogDescription,
  Close: DialogClose,
};
