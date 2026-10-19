"use client";

import type { MouseEventHandler } from "react";
import Link from "next/link";
import { Button as BaseButton } from "@base-ui/react/button";
import type { ButtonProps as BaseButtonProps } from "@base-ui/react/button";
import { cn, resolveClassName } from "@/lib/utils";

const variantStyles = {
  default:
    "bg-amber-400 text-ink-900 hover:bg-amber-500 focus-visible:ring-amber-400",
  outline:
    "border border-paper-50/80 bg-transparent text-paper-50 hover:bg-paper-50/10 focus-visible:ring-paper-50",
  ink: "border border-ink-900/15 bg-transparent text-ink-900 hover:bg-ink-900/5 focus-visible:ring-ink-900",
  ghost:
    "bg-transparent text-ink-600 hover:text-ink-900 focus-visible:ring-amber-400",
  destructive:
    "bg-red-800 text-paper-50 hover:bg-red-700 focus-visible:ring-red-400",
} as const;

const sizeStyles = {
  sm: "h-9 px-4 text-sm",
  default: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
  xl: "h-14 px-8 text-lg",
} as const;

export type ButtonVariant = keyof typeof variantStyles;
export type ButtonSize = keyof typeof sizeStyles;

type ButtonState = { disabled: boolean };

export type ButtonProps = BaseButtonProps & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
};

function buttonClasses(
  variant: ButtonVariant,
  size: ButtonSize,
  className?: ButtonProps["className"],
  state: ButtonState = { disabled: false },
) {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-medium tracking-wide transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-100",
    "disabled:pointer-events-none disabled:opacity-50",
    variantStyles[variant],
    sizeStyles[size],
    resolveClassName(className, state),
  );
}

export function Button({
  className,
  variant = "default",
  size = "default",
  href,
  ...props
}: ButtonProps) {
  if (href) {
    const { children, onClick } = props;

    return (
      <Link
        href={href}
        className={buttonClasses(variant, size, className)}
        onClick={onClick as MouseEventHandler<HTMLAnchorElement> | undefined}
      >
        {children}
      </Link>
    );
  }

  return (
    <BaseButton
      className={(state) => buttonClasses(variant, size, className, state)}
      {...props}
    />
  );
}
