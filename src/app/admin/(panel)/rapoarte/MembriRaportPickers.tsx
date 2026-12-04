"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDownIcon, UserIcon, UserPlusIcon, XIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import { FieldDescription, FieldError } from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import type { MembruPickerOption } from "@/lib/member/picker";
import {
  formatParticipantNames,
  normalizeParticipantKey,
  parseParticipantNames,
} from "@/lib/member/picker";
import { cn } from "@/lib/utils";
import { ParticipantiPickerModal } from "./ParticipantiPickerModal";

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

type MembruIntocmitPickerProps = {
  options: MembruPickerOption[];
  defaultValue: string;
  name: string;
  id: string;
  maxLength: number;
  required?: boolean;
  invalid?: boolean;
  error?: string;
};

export function MembruIntocmitPicker({
  options,
  defaultValue,
  name,
  id,
  maxLength,
  required,
  invalid,
  error,
}: MembruIntocmitPickerProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [emptyListOpen, setEmptyListOpen] = useState(false);
  const [browseOpen, setBrowseOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = normalizeSearch(value);
    if (!q || browseOpen) {
      return options.slice(0, 20);
    }
    return options
      .filter((option) => normalizeSearch(option.label).includes(q))
      .slice(0, 20);
  }, [options, value, browseOpen]);

  const listOpen = (emptyListOpen && value.trim() === "") || browseOpen;

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setEmptyListOpen(false);
        setBrowseOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const pick = (label: string) => {
    setValue(label.slice(0, maxLength));
    setEmptyListOpen(false);
    setBrowseOpen(false);
  };

  return (
    <div ref={rootRef} className="relative">
      <div className="flex gap-2">
        <Input
          id={id}
          name={name}
          type="text"
          role="combobox"
          aria-expanded={listOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-label="Întocmit"
          maxLength={maxLength}
          required={required}
          value={value}
          aria-invalid={invalid}
          onFocus={() => {
            if (value.trim() === "") {
              setEmptyListOpen(true);
            }
          }}
          onChange={(event) => {
            const next = event.target.value.slice(0, maxLength);
            setValue(next);
            setBrowseOpen(false);
            if (next.trim() === "") {
              setEmptyListOpen(true);
            } else {
              setEmptyListOpen(false);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setEmptyListOpen(false);
              setBrowseOpen(false);
            }
            if (event.key === "Enter" && listOpen && filtered[0]) {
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
          aria-label="Alege alt membru din listă"
          aria-expanded={browseOpen}
          onClick={() => {
            setBrowseOpen((open) => !open);
            setEmptyListOpen(false);
          }}
        >
          <ChevronDownIcon
            className={cn("size-4 transition-transform", browseOpen && "rotate-180")}
          />
        </Button>
      </div>

      {!error ? (
        <FieldDescription className="mt-2">
          Precompletat cu numele tău. Șterge câmpul sau deschide lista pentru alt membru.
        </FieldDescription>
      ) : null}

      {listOpen ? (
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

      {error ? <FieldError>{error}</FieldError> : null}
    </div>
  );
}

type ParticipantiMembriPickerProps = {
  options: MembruPickerOption[];
  defaultValue: string;
  name: string;
  id: string;
  maxLength: number;
  required?: boolean;
  invalid?: boolean;
  error?: string;
};

export function ParticipantiMembriPicker({
  options,
  defaultValue,
  name,
  id,
  maxLength,
  required,
  invalid,
  error,
}: ParticipantiMembriPickerProps) {
  const [value, setValue] = useState(defaultValue);
  const [modalOpen, setModalOpen] = useState(false);
  const participants = useMemo(() => parseParticipantNames(value), [value]);

  const removeParticipant = (nameToRemove: string) => {
    const key = normalizeParticipantKey(nameToRemove);
    setValue(
      formatParticipantNames(
        participants.filter((name) => normalizeParticipantKey(name) !== key),
      ),
    );
  };

  return (
    <div className="grid gap-2">
      <input type="hidden" name={name} value={value} required={required} />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="w-auto max-w-full shrink-0"
          onClick={() => setModalOpen(true)}
        >
          <UserPlusIcon className="size-4" aria-hidden />
          Adaugă participanți
        </Button>
        {participants.length > 0 ? (
          <span className="text-sm text-muted-foreground">
            {participants.length}{" "}
            {participants.length === 1 ? "participant" : "participanți"}
          </span>
        ) : null}
      </div>
      <ParticipantiPickerModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        options={options}
        currentValue={value}
        maxLength={maxLength}
        onConfirm={setValue}
      />
      <FieldDescription>
        Adaugă din modal sau scoate un participant direct din listă (salvezi raportul la final).
      </FieldDescription>
      <ol
        id={id}
        aria-invalid={invalid}
        className={cn(
          "list-none rounded-lg border border-border text-sm",
          participants.length === 0 && "px-3 py-4 text-muted-foreground",
          invalid && "border-destructive ring-3 ring-destructive/20",
        )}
      >
        {participants.length === 0 ? (
          <li>Niciun participant — apasă „Adaugă participanți”.</li>
        ) : (
          participants.map((participant, index) => (
            <li
              key={`${index}-${participant}`}
              className="flex items-center gap-3 border-b border-border px-3 py-2.5 last:border-b-0"
            >
              <span className="w-6 shrink-0 tabular-nums text-muted-foreground">{index + 1}.</span>
              <UserIcon className="size-4 shrink-0 opacity-60" aria-hidden />
              <span className="min-w-0 flex-1">{participant}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                aria-label={`Scoate ${participant}`}
                onClick={() => removeParticipant(participant)}
              >
                <XIcon className="size-4" aria-hidden />
              </Button>
            </li>
          ))
        )}
      </ol>
      {error ? <FieldError>{error}</FieldError> : null}
    </div>
  );
}
