"use client";

import { useMemo, useState } from "react";
import { UserIcon, UserPlusIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import { FieldDescription, FieldError } from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import type { MembruPickerOption } from "@/lib/member/picker";
import { parseParticipantNames } from "@/lib/member/picker";
import { cn } from "@/lib/utils";
import { MembriClubCombobox } from "./MembriClubCombobox";
import { ParticipantiPickerModal } from "./ParticipantiPickerModal";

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
  const [value, setValue] = useState(defaultValue);

  return (
    <>
      <MembriClubCombobox
        options={options}
        placeholder="Caută membru club…"
        ariaLabel="Alege membru pentru Întocmit"
        onPick={(label) => setValue(label.slice(0, maxLength))}
      />
      <FieldDescription className="mb-2">
        Alege din listă sau scrie manual mai jos.
      </FieldDescription>
      <Input
        id={id}
        name={name}
        type="text"
        maxLength={maxLength}
        required={required}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-invalid={invalid}
      />
      {error ? <FieldError>{error}</FieldError> : null}
    </>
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
      <FieldDescription>Gestionezi lista din modal — mai jos doar previzualizare.</FieldDescription>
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
            </li>
          ))
        )}
      </ol>
      {error ? <FieldError>{error}</FieldError> : null}
    </div>
  );
}
