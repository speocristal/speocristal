"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDownIcon, SearchIcon } from "lucide-react";
import { Checkbox } from "@/components/admin-ui/checkbox";
import { Input } from "@/components/admin-ui/input";
import { cn } from "@/lib/utils";

export type RapoarteListFilterOption = { id: string; label: string };

const VIEWPORT_MENU_MARGIN = 12;
/** Tailwind sm — meniu lat pe desktop, nu doar cât trigger-ul din grid. */
const DESKTOP_MENU_MIN_WIDTH = 300;
const DESKTOP_MENU_MEDIA = "(min-width: 640px)";

const triggerClassName =
  "flex h-9 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

function computeFilterMenuRect(trigger: HTMLElement) {
  const rect = trigger.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const maxWidth = Math.max(0, viewportWidth - VIEWPORT_MENU_MARGIN * 2);
  const desktop = window.matchMedia(DESKTOP_MENU_MEDIA).matches;

  let width = desktop
    ? Math.max(DESKTOP_MENU_MIN_WIDTH, rect.width)
    : Math.min(maxWidth, rect.width);
  width = Math.min(width, maxWidth);

  const fitsAnchoredLeft = rect.left + width <= viewportWidth - VIEWPORT_MENU_MARGIN;
  const fitsAnchoredRight = rect.right - width >= VIEWPORT_MENU_MARGIN;

  let left: number;
  if (fitsAnchoredLeft) {
    left = rect.left;
  } else if (fitsAnchoredRight) {
    left = rect.right - width;
  } else {
    const roomRight = viewportWidth - VIEWPORT_MENU_MARGIN - rect.left;
    const roomLeft = rect.right - VIEWPORT_MENU_MARGIN;
    if (roomRight >= roomLeft) {
      left = rect.left;
      width = Math.min(width, roomRight);
    } else {
      width = Math.min(width, roomLeft);
      left = rect.right - width;
    }
  }

  if (left < VIEWPORT_MENU_MARGIN) {
    left = VIEWPORT_MENU_MARGIN;
  }
  width = Math.min(width, viewportWidth - VIEWPORT_MENU_MARGIN - left);

  return {
    top: rect.bottom + 4,
    left,
    width,
  };
}

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function selectionSummary(
  value: string[],
  options: RapoarteListFilterOption[],
  emptyLabel: string,
) {
  if (value.length === 0) {
    return emptyLabel;
  }
  if (value.length === 1) {
    return options.find((o) => o.id === value[0])?.label ?? emptyLabel;
  }
  return `${value.length} selectate`;
}

type RapoarteListFilterMultiSelectProps = {
  id: string;
  label: string;
  emptyLabel: string;
  searchPlaceholder?: string;
  options: RapoarteListFilterOption[];
  value: string[];
  onChange: (value: string[]) => void;
  className?: string;
  /** Rând fix sus — value gol = bifat (ex. „Toți anii”). */
  allOptionLabel?: string;
  searchable?: boolean;
};

export function RapoarteListFilterMultiSelect({
  id,
  label,
  emptyLabel,
  searchPlaceholder = "Caută…",
  options,
  value,
  onChange,
  className,
  allOptionLabel,
  searchable = true,
}: RapoarteListFilterMultiSelectProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [menuRect, setMenuRect] = useState<{ top: number; left: number; width: number } | null>(
    null,
  );

  const filteredOptions = useMemo(() => {
    const q = normalizeSearch(search);
    if (!q) {
      return options;
    }
    return options.filter((option) => normalizeSearch(option.label).includes(q));
  }, [options, search]);

  const summary =
    allOptionLabel && value.length === 0
      ? allOptionLabel
      : selectionSummary(value, options, emptyLabel);

  const updateMenuRect = () => {
    const trigger = triggerRef.current;
    if (!trigger) {
      setMenuRect(null);
      return;
    }
    setMenuRect(computeFilterMenuRect(trigger));
  };

  useLayoutEffect(() => {
    if (!open) {
      return;
    }
    updateMenuRect();
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onScrollOrResize = () => updateMenuRect();
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("scroll", onScrollOrResize, true);
    return () => {
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scroll", onScrollOrResize, true);
    };
  }, [open]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
      setSearch("");
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  useEffect(() => {
    if (open && searchable) {
      searchRef.current?.focus();
    }
  }, [open, searchable]);

  const toggle = (optionId: string) => {
    onChange(
      value.includes(optionId) ? value.filter((v) => v !== optionId) : [...value, optionId],
    );
  };

  return (
    <div ref={rootRef} className={cn("grid gap-1.5", className)}>
      <span id={`${id}-label`} className="text-xs font-medium text-muted-foreground">
        {label}
      </span>
      <div className="relative min-w-0">
        <button
          ref={triggerRef}
          type="button"
          id={id}
          aria-labelledby={`${id}-label`}
          aria-haspopup="listbox"
          aria-expanded={open}
          className={triggerClassName}
          onClick={() => {
            if (open) {
              setSearch("");
            }
            setOpen((v) => !v);
          }}
        >
          <span className="min-w-0 truncate text-left">{summary}</span>
          <ChevronDownIcon
            className={cn("size-4 shrink-0 opacity-60 transition-transform", open && "rotate-180")}
            aria-hidden
          />
        </button>

        {open && menuRect && typeof document !== "undefined"
          ? createPortal(
              <div
                ref={menuRef}
                role="listbox"
                aria-labelledby={`${id}-label`}
                className="fixed z-[200] overflow-hidden rounded-md border border-black/12 bg-white text-[#1d1d1f] shadow-lg dark:border-white/14 dark:bg-[rgb(44_44_46/0.98)] dark:text-[#f5f5f7]"
                style={{
                  top: menuRect.top,
                  left: menuRect.left,
                  width: menuRect.width,
                }}
              >
                {searchable ? (
                  <div className="border-b border-black/10 p-2 dark:border-white/10">
                    <div className="relative">
                      <SearchIcon
                        aria-hidden
                        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 opacity-60"
                      />
                      <Input
                        ref={searchRef}
                        type="search"
                        placeholder={searchPlaceholder}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        className="h-8 border-black/12 bg-[#fafafa] pl-8 text-[#1d1d1f] dark:border-white/20 dark:bg-[rgb(44_44_46/0.98)] dark:text-[#f5f5f7]"
                        autoComplete="off"
                        onKeyDown={(event) => {
                          if (event.key === "Escape") {
                            setOpen(false);
                            setSearch("");
                          }
                        }}
                      />
                    </div>
                  </div>
                ) : null}
                <ul className="max-h-[min(14rem,50dvh)] overflow-y-auto overscroll-contain py-1">
                  {allOptionLabel ? (
                    <li className="border-b border-black/10 dark:border-white/10">
                      <label className="flex cursor-pointer items-center gap-2.5 px-3 py-2 hover:bg-black/5 dark:hover:bg-white/8">
                        <Checkbox
                          checked={value.length === 0}
                          onCheckedChange={() => onChange([])}
                        />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">
                          {allOptionLabel}
                        </span>
                      </label>
                    </li>
                  ) : null}
                  {options.length === 0 ? (
                    <li className="px-3 py-2 text-sm opacity-70">Nicio opțiune.</li>
                  ) : filteredOptions.length === 0 ? (
                    <li className="px-3 py-2 text-sm opacity-70">Niciun rezultat.</li>
                  ) : (
                    filteredOptions.map((option) => {
                      const checked = value.includes(option.id);
                      return (
                        <li key={option.id}>
                          <label className="flex cursor-pointer items-center gap-2.5 px-3 py-2 hover:bg-black/5 dark:hover:bg-white/8">
                            <Checkbox
                              checked={checked}
                              onCheckedChange={() => toggle(option.id)}
                            />
                            <span className="min-w-0 flex-1 truncate text-sm">{option.label}</span>
                          </label>
                        </li>
                      );
                    })
                  )}
                </ul>
              </div>,
              document.body,
            )
          : null}
      </div>
    </div>
  );
}
