"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDownIcon, SearchIcon, UserIcon } from "lucide-react";
import { Input } from "@/components/admin-ui/input";
import { cn } from "@/lib/utils";

export type AdminSearchableSelectOption = { id: string; label: string };

/** Același aspect ca `<select>`-ul „An aviz” din listă. */
export const adminSelectTriggerClassName =
  "flex h-9 w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const VIEWPORT_MENU_MARGIN = 12;

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function computeMenuRect(trigger: HTMLElement) {
  const rect = trigger.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const maxWidth = Math.max(0, viewportWidth - VIEWPORT_MENU_MARGIN * 2);
  const width = Math.min(maxWidth, rect.width);
  let left = rect.left;
  if (left + width > viewportWidth - VIEWPORT_MENU_MARGIN) {
    left = viewportWidth - VIEWPORT_MENU_MARGIN - width;
  }
  if (left < VIEWPORT_MENU_MARGIN) {
    left = VIEWPORT_MENU_MARGIN;
  }
  return {
    top: rect.bottom + 4,
    left,
    width: Math.min(width, viewportWidth - left - VIEWPORT_MENU_MARGIN),
  };
}

type AdminSearchableSingleSelectProps = {
  id: string;
  options: AdminSearchableSelectOption[];
  /** Id opțiune selectată; gol = neselectat sau text liber (autor). */
  selectedOptionId: string;
  onSelectedOptionIdChange: (id: string) => void;
  /** Text afișat pe trigger (label membru sau text liber). */
  displayValue: string;
  placeholder: string;
  disabled?: boolean;
  invalid?: boolean;
  searchPlaceholder?: string;
  allowCustomFromSearch?: boolean;
  onCustomPick?: (text: string) => void;
  "aria-labelledby"?: string;
};

export function AdminSearchableSingleSelect({
  id,
  options,
  selectedOptionId,
  onSelectedOptionIdChange,
  displayValue,
  placeholder,
  disabled,
  invalid,
  searchPlaceholder = "Caută…",
  allowCustomFromSearch,
  onCustomPick,
  "aria-labelledby": ariaLabelledBy,
}: AdminSearchableSingleSelectProps) {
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

  const trimmedSearch = search.trim();
  const showCustomPick =
    allowCustomFromSearch &&
    trimmedSearch.length > 0 &&
    !options.some((o) => normalizeSearch(o.label) === normalizeSearch(trimmedSearch));

  const updateMenuRect = () => {
    const trigger = triggerRef.current;
    if (!trigger) {
      setMenuRect(null);
      return;
    }
    setMenuRect(computeMenuRect(trigger));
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
    if (open) {
      searchRef.current?.focus();
    }
  }, [open]);

  const close = () => {
    setOpen(false);
    setSearch("");
  };

  const pick = (optionId: string) => {
    onSelectedOptionIdChange(optionId);
    close();
  };

  const pickCustom = () => {
    onCustomPick?.(trimmedSearch.slice(0, 120));
    onSelectedOptionIdChange("");
    close();
  };

  const triggerLabel = displayValue.trim() || placeholder;
  const isPlaceholder = !displayValue.trim();

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        id={id}
        disabled={disabled}
        aria-labelledby={ariaLabelledBy}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={invalid}
        className={cn(
          adminSelectTriggerClassName,
          disabled && "cursor-not-allowed opacity-60",
          invalid && "border-destructive ring-3 ring-destructive/20",
        )}
        onClick={() => {
          if (disabled) {
            return;
          }
          if (open) {
            setSearch("");
          }
          setOpen((v) => !v);
        }}
      >
        <span
          className={cn("min-w-0 truncate text-left", isPlaceholder && "text-muted-foreground")}
        >
          {triggerLabel}
        </span>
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
              className="fixed z-[250] overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-md"
              style={{
                top: menuRect.top,
                left: menuRect.left,
                width: menuRect.width,
              }}
            >
              <div className="border-b border-border/60 p-2">
                <div className="relative">
                  <SearchIcon
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    ref={searchRef}
                    type="search"
                    placeholder={searchPlaceholder}
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="h-8 pl-8"
                    autoComplete="off"
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        close();
                      }
                      if (event.key === "Enter") {
                        event.preventDefault();
                        if (showCustomPick) {
                          pickCustom();
                        } else if (filteredOptions[0]) {
                          pick(filteredOptions[0].id);
                        }
                      }
                    }}
                  />
                </div>
              </div>
              <ul className="max-h-[min(14rem,50dvh)] overflow-y-auto overscroll-contain py-1">
                {showCustomPick ? (
                  <li role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      className="flex w-full cursor-pointer items-center gap-2 border-b border-border/60 px-3 py-2 text-left text-sm hover:bg-accent"
                      onClick={pickCustom}
                    >
                      Folosește „{trimmedSearch.slice(0, 48)}
                      {trimmedSearch.length > 48 ? "…" : ""}”
                    </button>
                  </li>
                ) : null}
                {options.length === 0 ? (
                  <li className="px-3 py-2 text-sm text-muted-foreground">Nicio opțiune.</li>
                ) : filteredOptions.length === 0 && !showCustomPick ? (
                  <li className="px-3 py-2 text-sm text-muted-foreground">Niciun rezultat.</li>
                ) : (
                  filteredOptions.map((option) => {
                    const selected = option.id === selectedOptionId;
                    return (
                      <li key={option.id} role="presentation">
                        <button
                          type="button"
                          role="option"
                          aria-selected={selected}
                          className={cn(
                            "flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent",
                            selected && "bg-accent/80 font-medium",
                          )}
                          onClick={() => pick(option.id)}
                        >
                          <UserIcon className="size-4 shrink-0 opacity-60" aria-hidden />
                          <span className="min-w-0 truncate">{option.label}</span>
                        </button>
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
  );
}