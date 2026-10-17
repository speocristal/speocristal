"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDownIcon, UserIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import { Input } from "@/components/admin-ui/input";
import type { MembruPickerOption } from "@/lib/member/picker";
import { cn } from "@/lib/utils";

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

type MembriClubComboboxProps = {
  options: MembruPickerOption[];
  placeholder: string;
  ariaLabel: string;
  onPick: (label: string) => void;
  className?: string;
};

export function MembriClubCombobox({
  options,
  placeholder,
  ariaLabel,
  onPick,
  className,
}: MembriClubComboboxProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    if (!q) {
      return options.slice(0, 20);
    }
    return options
      .filter((option) => normalizeSearch(option.label).includes(q))
      .slice(0, 20);
  }, [options, query]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const pick = (label: string) => {
    onPick(label);
    setQuery("");
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={cn("relative mb-2", className)}>
      <div className="flex gap-2">
        <Input
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-label={ariaLabel}
          placeholder={placeholder}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
            }
            if (event.key === "Enter" && filtered[0]) {
              event.preventDefault();
              pick(filtered[0].label);
            }
          }}
          className="pr-9"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Deschide lista de membri"
          onClick={() => setOpen((value) => !value)}
        >
          <ChevronDownIcon className={cn("size-4 transition-transform", open && "rotate-180")} />
        </Button>
      </div>

      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-border bg-popover py-1 shadow-md"
        >
          {options.length === 0 ? (
            <li className="px-3 py-2 text-sm text-muted-foreground">
              Niciun membru în registru.{" "}
              <Link href="/admin/membri" className="text-foreground underline underline-offset-2">
                Membri club
              </Link>{" "}
              — invită persoane, apoi reîncarcă pagina.
            </li>
          ) : filtered.length === 0 ? (
            <li className="px-3 py-2 text-sm text-muted-foreground">Niciun rezultat.</li>
          ) : (
            filtered.map((option) => (
              <li key={option.id} role="option">
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent"
                  onClick={() => pick(option.label)}
                >
                  <UserIcon className="size-4 shrink-0 opacity-60" aria-hidden />
                  <span className="truncate">{option.label}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
