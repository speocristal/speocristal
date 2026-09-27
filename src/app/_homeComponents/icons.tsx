import { cn } from "@/lib/utils";

type IconProps = {
  className?: string;
};

export function SafetyIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn("size-10", className)}>
      <path
        d="M24 6 10 12v10c0 9.2 5.6 16.8 14 20 8.4-3.2 14-10.8 14-20V12L24 6Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="m18 24 4 4 8-10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GearIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn("size-10", className)}>
      <path
        d="M16 8h16l3 8h5v8h-5l-3 8H16l-3-8H8v-8h5l3-8Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="24" r="5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function GuidesIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn("size-10", className)}>
      <circle cx="24" cy="16" r="6" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 38c1.6-7 6-11 12-11s10.4 4 12 11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="36" cy="18" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M40.5 34.5c-.4-3.6-2.4-6.2-5.5-7.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NatureIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn("size-10", className)}>
      <path d="M24 40V22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M24 28c-6-2-10-8-10-16 8 0 14 6 16 14-2-1-4-1-6 0"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M24 24c6-1 12-6 14-14-9 1-14 7-14 16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SmoothIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn("size-10", className)}>
      <circle cx="24" cy="24" r="14" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M24 14v10l7 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CalmIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn("size-10", className)}>
      <circle cx="24" cy="24" r="14" stroke="currentColor" strokeWidth="1.5" />
      <path d="M18 22h.01M30 22h.01" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M18 29c1.6 2 3.7 3 6 3s4.4-1 6-3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HealthIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn("size-10", className)}>
      <path
        d="M24 38s-12-7.4-12-16a7 7 0 0 1 12-4 7 7 0 0 1 12 4c0 8.6-12 16-12 16Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EyeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn("size-10", className)}>
      <path
        d="M6 24s7-12 18-12 18 12 18 12-7 12-18 12S6 24 6 24Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="24" r="5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function SunIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn("size-10", className)}>
      <circle cx="24" cy="24" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M24 8v4M24 36v4M8 24h4M36 24h4M12.2 12.2l2.8 2.8M33 33l2.8 2.8M12.2 35.8 15 33M33 15l2.8-2.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SleepIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn("size-10", className)}>
      <path
        d="M30 34.5A12 12 0 1 1 21 13a14 14 0 0 0 9 21.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FacebookIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn("size-5", className)}>
      <path
        d="M14 8h3V5h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h3l1-3h-4V9c0-.6.4-1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InstagramIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn("size-5", className)}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" />
    </svg>
  );
}

export function WhatsAppIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn("size-5", className)}>
      <path
        d="M12 2a10 10 0 0 0-8.7 14.9L2 22l5.3-1.2A10 10 0 1 0 12 2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M8.8 9.1c.2-.5.4-.5.6-.5h.5c.2 0 .4 0 .5.3l.7 1.6c.1.2.1.4 0 .6l-.4.5c-.1.2-.1.3 0 .5.3.5.8 1 1.4 1.3.2.1.3.1.5 0l.5-.4c.2-.1.4-.1.6 0l1.6.7c.3.1.3.3.3.5v.5c0 .2-.1.4-.5.6-1 .5-2.1.4-3.2-.2-1.4-.8-2.5-1.9-3.3-3.3-.6-1.1-.7-2.2-.2-3.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function YoutubeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn("size-5", className)}>
      <rect x="3" y="6" width="18" height="12" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="m10 9.5 6 2.5-6 2.5v-5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
