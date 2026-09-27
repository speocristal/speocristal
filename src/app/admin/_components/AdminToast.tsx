"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircle2Icon,
  InfoIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "warning" | "info";

export type ToastInput = {
  title: string;
  description?: string;
  variant?: ToastVariant;
};

type ToastItem = ToastInput & {
  id: string;
  variant: ToastVariant;
};

type AdminToastContextValue = {
  toast: (input: ToastInput) => void;
};

const AdminToastContext = createContext<AdminToastContextValue | null>(null);

const VARIANT_STYLES: Record<
  ToastVariant,
  { wrap: string; iconWrap: string; icon: LucideIcon; title: string; description: string }
> = {
  success: {
    wrap: "border-emerald-600/30 bg-emerald-50 shadow-emerald-900/10 dark:border-emerald-400/35 dark:bg-emerald-950/90",
    iconWrap: "bg-emerald-600 text-white dark:bg-emerald-500",
    icon: CheckCircle2Icon,
    title: "text-emerald-950 dark:text-emerald-50",
    description: "text-emerald-900/85 dark:text-emerald-100/85",
  },
  error: {
    wrap: "border-red-600/35 bg-red-50 shadow-red-900/10 dark:border-red-400/40 dark:bg-red-950/90",
    iconWrap: "bg-red-600 text-white dark:bg-red-500",
    icon: AlertCircleIcon,
    title: "text-red-950 dark:text-red-50",
    description: "text-red-900/85 dark:text-red-100/85",
  },
  warning: {
    wrap: "border-amber-600/35 bg-amber-50 shadow-amber-900/10 dark:border-amber-400/40 dark:bg-amber-950/90",
    iconWrap: "bg-amber-600 text-white dark:bg-amber-500",
    icon: AlertTriangleIcon,
    title: "text-amber-950 dark:text-amber-50",
    description: "text-amber-900/85 dark:text-amber-100/85",
  },
  info: {
    wrap: "border-sky-600/30 bg-sky-50 shadow-sky-900/10 dark:border-sky-400/35 dark:bg-sky-950/90",
    iconWrap: "bg-sky-600 text-white dark:bg-sky-500",
    icon: InfoIcon,
    title: "text-sky-950 dark:text-sky-50",
    description: "text-sky-900/85 dark:text-sky-100/85",
  },
};

export function useAdminToast() {
  const context = useContext(AdminToastContext);
  if (!context) {
    throw new Error("useAdminToast must be used within AdminToastProvider");
  }
  return context;
}

export function AdminToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      const id = crypto.randomUUID();
      const item: ToastItem = {
        id,
        title: input.title,
        description: input.description,
        variant: input.variant ?? "info",
      };
      setToasts((current) => [...current, item]);
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <AdminToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-relevant="additions"
        className="pointer-events-none fixed right-4 top-4 z-[200] flex w-[min(calc(100vw-2rem),22rem)] flex-col gap-2 sm:right-6 sm:top-6"
      >
        {toasts.map((item) => {
          const styles = VARIANT_STYLES[item.variant];
          const Icon = styles.icon;
          return (
            <div
              key={item.id}
              role="status"
              data-toast-variant={item.variant}
              className={cn(
                "pointer-events-auto flex gap-3 rounded-xl border p-3 shadow-lg animate-in fade-in slide-in-from-top-2 duration-200",
                styles.wrap,
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                  styles.iconWrap,
                )}
                aria-hidden
              >
                <Icon className="size-4" strokeWidth={2.25} />
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className={cn("text-sm font-semibold leading-snug", styles.title)}>{item.title}</p>
                {item.description ? (
                  <p className={cn("mt-1 text-xs leading-relaxed", styles.description)}>
                    {item.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className={cn(
                  "shrink-0 self-start rounded-md p-1 opacity-70 transition hover:opacity-100",
                  styles.title,
                  "hover:bg-black/5 dark:hover:bg-white/10",
                )}
                aria-label="Închide notificarea"
              >
                <XIcon className="size-3.5" aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
    </AdminToastContext.Provider>
  );
}
