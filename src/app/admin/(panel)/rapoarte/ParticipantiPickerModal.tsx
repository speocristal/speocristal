"use client";

import { useEffect, useMemo, useState } from "react";
import { PlusIcon, UserIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import { Checkbox } from "@/components/admin-ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/admin-ui/dialog";
import { FieldLabel } from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import type { MembruPickerOption } from "@/lib/member/picker";
import {
  formatParticipantNames,
  normalizeParticipantKey,
  parseParticipantNames,
} from "@/lib/member/picker";
import { cn } from "@/lib/utils";

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

type ParticipantiPickerModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options: MembruPickerOption[];
  currentValue: string;
  maxLength: number;
  onConfirm: (formatted: string) => void;
};

export function ParticipantiPickerModal({
  open,
  onOpenChange,
  options,
  currentValue,
  maxLength,
  onConfirm,
}: ParticipantiPickerModalProps) {
  const [search, setSearch] = useState("");
  const [customName, setCustomName] = useState("");
  const [draftNames, setDraftNames] = useState<string[]>([]);

  useEffect(() => {
    if (open) {
      setDraftNames(parseParticipantNames(currentValue));
      setSearch("");
      setCustomName("");
    }
  }, [open, currentValue]);

  const optionKeys = useMemo(
    () => new Set(options.map((option) => normalizeParticipantKey(option.label))),
    [options],
  );

  const filteredOptions = useMemo(() => {
    const q = normalizeSearch(search);
    if (!q) {
      return options;
    }
    return options.filter((option) => normalizeSearch(option.label).includes(q));
  }, [options, search]);

  const customSelected = useMemo(
    () =>
      draftNames.filter((name) => !optionKeys.has(normalizeParticipantKey(name))),
    [draftNames, optionKeys],
  );

  const isSelected = (label: string) =>
    draftNames.some((name) => normalizeParticipantKey(name) === normalizeParticipantKey(label));

  const toggleName = (label: string) => {
    const key = normalizeParticipantKey(label);
    setDraftNames((current) => {
      if (current.some((name) => normalizeParticipantKey(name) === key)) {
        return current.filter((name) => normalizeParticipantKey(name) !== key);
      }
      return [...current, label.trim()];
    });
  };

  const addCustomName = () => {
    const trimmed = customName.trim();
    if (!trimmed) {
      return;
    }
    toggleName(trimmed);
    setCustomName("");
  };

  const handleConfirm = () => {
    const formatted = formatParticipantNames(draftNames);
    if (formatted.length > maxLength) {
      onConfirm(formatted.slice(0, maxLength));
    } else {
      onConfirm(formatted);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "flex flex-col gap-0 overflow-hidden p-0",
          "max-sm:fixed max-sm:inset-0 max-sm:top-0 max-sm:left-0 max-sm:h-dvh max-sm:max-h-dvh max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:ring-0",
          "sm:max-h-[min(90vh,640px)] sm:max-w-lg",
        )}
      >
        <DialogHeader className="shrink-0 border-b px-4 py-4 pr-12">
          <DialogTitle>Participanți la tură</DialogTitle>
          <DialogDescription>
            Caută membrii clubului, bifează-i pe cei prezenți sau adaugă nume care nu sunt în
            registru.
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden px-4 py-4 max-sm:pb-2">
          <div className="grid gap-1.5">
            <FieldLabel htmlFor="participanti-modal-search">Caută membru</FieldLabel>
            <Input
              id="participanti-modal-search"
              type="search"
              placeholder="Nume, prenume sau email…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              autoFocus
            />
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-2">
            <p className="shrink-0 text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Membri club ({draftNames.length} selectați)
            </p>
            <ul
              className={cn(
                "min-h-[8rem] overflow-y-auto rounded-lg border border-border max-sm:min-h-0 max-sm:flex-1 sm:max-h-52",
                filteredOptions.length === 0 && "py-6 text-center text-sm text-muted-foreground",
              )}
            >
              {filteredOptions.length === 0 ? (
                <li className="px-3">
                  {options.length === 0
                    ? "Niciun membru în registru — poți adăuga nume manual mai jos."
                    : "Niciun rezultat pentru căutare."}
                </li>
              ) : (
                filteredOptions.map((option) => {
                  const checked = isSelected(option.label);
                  return (
                    <li key={option.id} className="border-b border-border last:border-b-0">
                      <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5 hover:bg-accent/50">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleName(option.label)}
                        />
                        <UserIcon className="size-4 shrink-0 opacity-60" aria-hidden />
                        <span className="min-w-0 flex-1 truncate text-sm">{option.label}</span>
                      </label>
                    </li>
                  );
                })
              )}
            </ul>
          </div>

          <div className="grid shrink-0 gap-2 border-t border-border pt-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Participant neînregistrat
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="participanti-modal-custom"
                type="text"
                placeholder="Nume și prenume"
                value={customName}
                className="min-w-0 flex-1"
                onChange={(event) => setCustomName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addCustomName();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                className="shrink-0 sm:min-w-[7.5rem]"
                onClick={addCustomName}
              >
                <PlusIcon className="size-4" aria-hidden />
                Adaugă
              </Button>
            </div>
            {customSelected.length > 0 ? (
              <ul className="flex flex-wrap gap-2 pt-1">
                {customSelected.map((name) => (
                  <li key={name}>
                    <button
                      type="button"
                      className="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 text-sm hover:bg-muted"
                      onClick={() => toggleName(name)}
                      title="Click pentru a scoate din listă"
                    >
                      <Checkbox checked className="pointer-events-none size-3.5" tabIndex={-1} />
                      <span className="truncate">{name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        <div className="shrink-0 border-t bg-muted/40 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex flex-col-reverse gap-2 sm:ml-auto sm:flex-row sm:justify-end sm:gap-3">
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full sm:min-w-[8.5rem] sm:w-auto"
              onClick={() => onOpenChange(false)}
            >
              Anulează
            </Button>
            <Button
              type="button"
              className="h-10 w-full sm:min-w-[8.5rem] sm:w-auto"
              onClick={handleConfirm}
            >
              Confirmă{draftNames.length > 0 ? ` (${draftNames.length})` : ""}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
