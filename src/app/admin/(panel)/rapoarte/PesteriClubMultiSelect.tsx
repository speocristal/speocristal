"use client";

import { useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import { CheckIcon, ChevronDownIcon, MountainIcon, PlusIcon, XIcon } from "lucide-react";
import { AdminRemoveMediaButton } from "@/app/admin/_components/AdminRemoveMediaButton";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { Badge } from "@/components/admin-ui/badge";
import { Button } from "@/components/admin-ui/button";
import { Input } from "@/components/admin-ui/input";
import { createPesteraClubQuick } from "@/app/admin/(panel)/pesteri-club/actions";
import { PESTERI_CLUB_LIMITS } from "@/lib/pesteri-club";
import { RAPOARTE_TURA_LIMITS } from "@/lib/rapoarte-tura";
import { cn } from "@/lib/utils";

export type PesteraClubOption = {
  id: number;
  nume: string;
  slug: string;
};

type PesteriClubMultiSelectProps = {
  name: string;
  options: PesteraClubOption[];
  defaultValue?: number[];
};

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function PesteriClubMultiSelect({
  name,
  options,
  defaultValue = [],
}: PesteriClubMultiSelectProps) {
  const listId = useId();
  const newNumeId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const { toast } = useAdminToast();
  const [localOptions, setLocalOptions] = useState(options);
  const [selectedIds, setSelectedIds] = useState<number[]>(defaultValue);
  const [query, setQuery] = useState("");
  const [newNume, setNewNume] = useState("");
  const [open, setOpen] = useState(false);
  const [adding, startAdding] = useTransition();

  useEffect(() => {
    setLocalOptions(options);
  }, [options]);

  const selected = useMemo(
    () =>
      selectedIds
        .map((id) => localOptions.find((o) => o.id === id))
        .filter((o): o is PesteraClubOption => o != null),
    [localOptions, selectedIds],
  );

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    return localOptions
      .filter((o) => !selectedIds.includes(o.id))
      .filter((o) => {
        if (!q) {
          return true;
        }
        const haystack = normalizeSearch(`${o.nume} ${o.slug}`);
        return haystack.includes(q);
      })
      .slice(0, 12);
  }, [localOptions, query, selectedIds]);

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
    if (selectedIds.length >= RAPOARTE_TURA_LIMITS.pesteriClub) {
      return;
    }
    setSelectedIds((current) => [...current, id]);
    setQuery("");
    setOpen(false);
  };

  const remove = (id: number) => {
    setSelectedIds((current) => current.filter((v) => v !== id));
  };

  const atLimit = selectedIds.length >= RAPOARTE_TURA_LIMITS.pesteriClub;

  const quickAdd = () => {
    const nume = newNume.trim() || query.trim();
    if (!nume) {
      toast({
        title: "Introdu numele peșterii",
        description: "Sau scrie în câmpul de căutare de mai sus.",
        variant: "error",
      });
      return;
    }
    if (atLimit) {
      return;
    }

    startAdding(async () => {
      const result = await createPesteraClubQuick(nume);
      if (!result.ok) {
        toast({ title: result.error, variant: "error" });
        return;
      }

      const pestera = result.pestera;
      setLocalOptions((current) => {
        if (current.some((o) => o.id === pestera.id)) {
          return current;
        }
        return [...current, pestera].sort((a, b) =>
          a.nume.localeCompare(b.nume, "ro"),
        );
      });
      setSelectedIds((current) =>
        current.includes(pestera.id) ? current : [...current, pestera.id],
      );
      setNewNume("");
      setQuery("");
      setOpen(false);
      toast({
        title: `„${pestera.nume}” a fost adăugată în registru`,
        description: "Peștera este selectată pentru acest raport.",
        variant: "success",
      });
    });
  };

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
                className="gap-2 rounded-full py-2 pr-1.5 pl-3 text-sm font-medium"
              >
                <MountainIcon className="size-4 shrink-0 opacity-70" aria-hidden />
                <span className="max-w-[18rem] truncate">{pestera.nume}</span>
                <AdminRemoveMediaButton
                  title={`Scoți „${pestera.nume}” din raport?`}
                  onConfirm={() => remove(pestera.id)}
                  trigger={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-lg"
                      className="size-7 shrink-0 cursor-pointer rounded-full"
                      aria-label={`Scoate ${pestera.nume}`}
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
              atLimit
                ? `Maximum ${RAPOARTE_TURA_LIMITS.pesteriClub} peșteri`
                : localOptions.length === 0
                  ? "Caută sau adaugă peșteră nouă…"
                  : "Caută peșteră din registru…"
            }
            value={query}
            disabled={atLimit}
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
            disabled={localOptions.length === 0 || atLimit}
            onClick={() => setOpen((v) => !v)}
          >
            <ChevronDownIcon className={cn("size-4 transition-transform", open && "rotate-180")} />
          </Button>
        </div>

        {open && localOptions.length > 0 && !atLimit ? (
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
                    <span className="min-w-0 flex-1 font-medium">{pestera.nume}</span>
                    <CheckIcon className="size-4 shrink-0 opacity-0" aria-hidden />
                  </button>
                </li>
              ))
            )}
          </ul>
        ) : null}
      </div>

      {!atLimit ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1 space-y-1.5">
            <label htmlFor={newNumeId} className="text-xs font-medium text-muted-foreground">
              Peșteră nouă (registru club)
            </label>
            <Input
              id={newNumeId}
              type="text"
              maxLength={PESTERI_CLUB_LIMITS.nume}
              placeholder="ex. Peștera Zapodie"
              value={newNume}
              disabled={adding}
              onChange={(event) => setNewNume(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  quickAdd();
                }
              }}
            />
          </div>
          <Button
            type="button"
            variant="secondary"
            className="shrink-0"
            disabled={adding}
            onClick={quickAdd}
          >
            <PlusIcon className="size-4" />
            {adding ? "Se adaugă…" : "Adaugă peșteră"}
          </Button>
        </div>
      ) : null}

      <p className="text-xs text-muted-foreground">
        {selectedIds.length}/{RAPOARTE_TURA_LIMITS.pesteriClub} selectate · din registrul intern,
        nu de pe site. „Adaugă peșteră” o salvează în registru și o leagă de raport.
      </p>
    </div>
  );
}
