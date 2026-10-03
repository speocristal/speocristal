"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CheckIcon, ChevronDownIcon, MountainIcon, XIcon } from "lucide-react";
import { AdminRemoveMediaButton } from "@/app/admin/_components/AdminRemoveMediaButton";
import { Badge } from "@/components/admin-ui/badge";
import { Button } from "@/components/admin-ui/button";
import { Input } from "@/components/admin-ui/input";
import { NOUTATI_LIMITS } from "@/lib/noutati";
import { cn } from "@/lib/utils";

export type PesteraOption = {
  id: number;
  titlu: string;
  slug: string;
  locatie: string | null;
};

type PesteriMultiSelectProps = {
  name: string;
  options: PesteraOption[];
  defaultValue?: number[];
};

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function PesteriMultiSelect({
  name,
  options,
  defaultValue = [],
}: PesteriMultiSelectProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>(defaultValue);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const selected = useMemo(
    () =>
      selectedIds
        .map((id) => options.find((o) => o.id === id))
        .filter((o): o is PesteraOption => o != null),
    [options, selectedIds],
  );

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    return options
      .filter((o) => !selectedIds.includes(o.id))
      .filter((o) => {
        if (!q) {
          return true;
        }
        const haystack = normalizeSearch(`${o.titlu} ${o.locatie ?? ""} ${o.slug}`);
        return haystack.includes(q);
      })
      .slice(0, 12);
  }, [options, query, selectedIds]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const add = (id: number) => {
    if (selectedIds.includes(id)) {
      return;
    }
    if (selectedIds.length >= NOUTATI_LIMITS.pesteriLegate) {
      return;
    }
    setSelectedIds((current) => [...current, id]);
    setQuery("");
    setOpen(false);
  };

  const remove = (id: number) => {
    setSelectedIds((current) => current.filter((v) => v !== id));
  };

  const atLimit = selectedIds.length >= NOUTATI_LIMITS.pesteriLegate;

  return (
    <div ref={rootRef} className="grid gap-3">
      {selectedIds.map((id) => (
        <input key={id} type="hidden" name={name} value={String(id)} />
      ))}

      {selected.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {selected.map((pestera) => (
            <li key={pestera.id}>
              <Badge
                variant="secondary"
                className="cursor-pointer gap-2 rounded-full py-2 pr-1.5 pl-3 text-sm font-medium"
              >
                <MountainIcon className="size-4 shrink-0 opacity-70" aria-hidden />
                <span className="max-w-[18rem] truncate">{pestera.titlu}</span>
                <AdminRemoveMediaButton
                  title={`Scoți legătura cu „${pestera.titlu}”?`}
                  onConfirm={() => remove(pestera.id)}
                  trigger={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-lg"
                      className="size-7 shrink-0 cursor-pointer rounded-full"
                      aria-label={`Scoate ${pestera.titlu}`}
                    />
                  }
                  triggerChildren={<XIcon className="size-4" />}
                />
              </Badge>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="relative">
        <div className="flex gap-2">
          <Input
            type="search"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            placeholder={
              options.length === 0
                ? "Nu există peșteri — adaugă una în admin"
                : atLimit
                  ? `Maximum ${NOUTATI_LIMITS.pesteriLegate} peșteri`
                  : "Caută peșteră…"
            }
            value={query}
            disabled={options.length === 0 || atLimit}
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
                add(filtered[0].id);
              }
            }}
            className="pr-9"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Deschide lista de peșteri"
            disabled={options.length === 0 || atLimit}
            onClick={() => setOpen((v) => !v)}
          >
            <ChevronDownIcon className={cn("size-4 transition-transform", open && "rotate-180")} />
          </Button>
        </div>

        {open && options.length > 0 && !atLimit ? (
          <ul
            id={listId}
            role="listbox"
            className="absolute z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-border bg-popover py-1 shadow-md"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-sm text-muted-foreground">Niciun rezultat.</li>
            ) : (
              filtered.map((pestera) => (
                <li key={pestera.id}>
                  <button
                    type="button"
                    role="option"
                    className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-muted"
                    onClick={() => add(pestera.id)}
                  >
                    <MountainIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{pestera.titlu}</span>
                      {pestera.locatie ? (
                        <span className="block truncate text-xs text-muted-foreground">
                          {pestera.locatie}
                        </span>
                      ) : null}
                    </span>
                    <CheckIcon className="size-4 shrink-0 opacity-0" aria-hidden />
                  </button>
                </li>
              ))
            )}
          </ul>
        ) : null}
      </div>

      <p className="text-xs text-muted-foreground">
        {selectedIds.length}/{NOUTATI_LIMITS.pesteriLegate} selectate · apar la finalul anunțului
        public
      </p>
    </div>
  );
}
