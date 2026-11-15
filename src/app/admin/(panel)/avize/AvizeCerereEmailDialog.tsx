"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { RapoarteListFilterMultiSelect } from "@/app/admin/(panel)/rapoarte/RapoarteListFilterMultiSelect";
import {
  buildAvizCerereMesajDefault,
  contactFromMembruOption,
  sortAvizCerereEntries,
  upsertAvizCerereCavitatiInMesaj,
  upsertAvizCerereContactInMesaj,
} from "@/lib/avize-cerere";
import { AdminSearchableSingleSelect } from "@/app/admin/_components/AdminSearchableSingleSelect";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { XIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/admin-ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Textarea } from "@/components/admin-ui/textarea";
import type { AvizCavitate } from "@/lib/avize";
import type { MembruContactPickerOption, MembruPickerOption } from "@/lib/member/picker";
import { cn } from "@/lib/utils";
import { sendAvizCerereEmailAction, type AvizCerereFormState } from "./cerere-actions";

const AUTOR_MAX = 120;
const MESAJ_MAX = 8000;

type AvizeCerereEmailDialogProps = {
  /** Rândul din listă de pe care s-a deschis cererea — preselectat în „Peșteri din aviz”. */
  triggerEntry: AvizCavitate | null;
  /** Toate cavitățile din avizul anului curent. */
  avizEntries: AvizCavitate[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  membriOptions: MembruPickerOption[];
  membriContactOptions: MembruContactPickerOption[];
  defaultAutor: string;
};

function formatContactUrgentSummary(option: MembruContactPickerOption): string {
  const tel = option.telefon?.trim() || "—";
  return `${option.label} · ${tel} · ${option.email}`;
}

function autorOptionIdForLabel(
  label: string,
  options: MembruPickerOption[],
): string {
  const normalized = label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
  if (!normalized) {
    return "";
  }
  return (
    options.find(
      (option) =>
        option.label
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .trim() === normalized,
    )?.id ?? ""
  );
}

export function AvizeCerereEmailDialog({
  triggerEntry,
  avizEntries,
  open,
  onOpenChange,
  membriOptions,
  membriContactOptions,
  defaultAutor,
}: AvizeCerereEmailDialogProps) {
  const { toast } = useAdminToast();
  const [state, formAction, pending] = useActionState(
    sendAvizCerereEmailAction,
    undefined as AvizCerereFormState,
  );
  const [mesaj, setMesaj] = useState("");
  const [autor, setAutor] = useState(defaultAutor);
  const [autorOptionId, setAutorOptionId] = useState("");
  const [contactMembruId, setContactMembruId] = useState("");
  const [contactUrgentSummary, setContactUrgentSummary] = useState("");
  const [selectedAvizIds, setSelectedAvizIds] = useState<number[]>([]);
  const [formKey, setFormKey] = useState(0);

  const avizSelectOptions = useMemo(
    () =>
      sortAvizCerereEntries(avizEntries).map((row) => ({
        id: String(row.id),
        label: row.denumire_cavitate,
      })),
    [avizEntries],
  );

  useEffect(() => {
    if (open && triggerEntry) {
      const initialIds = [triggerEntry.id];
      const initialRows = avizEntries.filter((row) => initialIds.includes(row.id));
      setSelectedAvizIds(initialIds);
      setMesaj(buildAvizCerereMesajDefault(initialRows));
      setAutor(defaultAutor);
      setAutorOptionId(autorOptionIdForLabel(defaultAutor, membriOptions));
      setContactMembruId("");
      setContactUrgentSummary("");
      setFormKey((k) => k + 1);
    }
  }, [open, triggerEntry?.id, triggerEntry, avizEntries, defaultAutor, membriOptions]);

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut trimite", description: state.error, variant: "error" });
    }
    if (state?.fieldErrors) {
      const message = Object.values(state.fieldErrors).find(Boolean);
      if (message) {
        toast({ title: "Verifică formularul", description: message, variant: "error" });
      }
    }
    if (state?.success) {
      toast({
        title: "Cerere trimisă",
        description: "Emailul a fost expediat.",
        variant: "success",
      });
      onOpenChange(false);
    }
  }, [state, toast, onOpenChange]);

  const handleContactChange = (membruId: string) => {
    setContactMembruId(membruId);
    const option = membriContactOptions.find((o) => o.id === membruId);
    if (!option) {
      setContactUrgentSummary("");
      setMesaj((current) => upsertAvizCerereContactInMesaj(current, null));
      return;
    }
    setContactUrgentSummary(formatContactUrgentSummary(option));
    const contact = contactFromMembruOption(option);
    setMesaj((current) => upsertAvizCerereContactInMesaj(current, contact));
  };

  const handleAvizSelectionChange = (ids: string[]) => {
    const numericIds = ids.map(Number).filter((id) => Number.isInteger(id) && id > 0);
    setSelectedAvizIds(numericIds);
    const rows = avizEntries.filter((row) => numericIds.includes(row.id));
    setMesaj((current) => upsertAvizCerereCavitatiInMesaj(current, rows));
  };

  const selectedRows = useMemo(
    () => avizEntries.filter((row) => selectedAvizIds.includes(row.id)),
    [avizEntries, selectedAvizIds],
  );

  const dialogTitle = useMemo(() => {
    if (!triggerEntry) {
      return "Cerere email";
    }
    if (selectedRows.length <= 1) {
      const name = selectedRows[0]?.denumire_cavitate ?? triggerEntry.denumire_cavitate;
      return `Cerere email — ${name}`;
    }
    return `Cerere email — ${selectedRows.length} peșteri (aviz ${triggerEntry.an})`;
  }, [triggerEntry, selectedRows]);

  const primaryAvizId = selectedAvizIds[0] ?? triggerEntry?.id ?? 0;
  const autorFormKey = triggerEntry ? `${triggerEntry.id}-${formKey}-${defaultAutor}` : "closed";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "flex flex-col gap-0 overflow-hidden p-0",
          "max-sm:fixed max-sm:inset-0 max-sm:top-0 max-sm:left-0 max-sm:h-dvh max-sm:max-h-dvh max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:ring-0",
          "sm:h-[80vh] sm:max-h-[80vh] sm:max-w-2xl",
        )}
      >
        {triggerEntry ? (
          <>
            <DialogHeader className="relative sticky top-0 z-10 shrink-0 border-b border-border/60 bg-popover px-4 py-4 pr-14">
              <DialogClose
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={pending}
                    className="absolute top-3 right-3 z-20 size-9 shrink-0"
                    aria-label="Închide formularul"
                  />
                }
              >
                <XIcon className="size-4" aria-hidden />
              </DialogClose>
              <DialogTitle className="text-left leading-snug">{dialogTitle}</DialogTitle>
              <DialogDescription className="text-left">
                Trimite cererea către CPS (email din configurarea site-ului). Verifică mesajul înainte
                de trimitere.
              </DialogDescription>
            </DialogHeader>

            <form
              key={autorFormKey}
              action={formAction}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <input type="hidden" name="avizId" value={primaryAvizId} readOnly />
              <input type="hidden" name="autor" value={autor} required readOnly />
              <input type="hidden" name="contactUrgent" value={contactUrgentSummary} readOnly />

              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4">
              <Field>
                <RapoarteListFilterMultiSelect
                  id="aviz-cerere-pesteri"
                  label="Peșteri din aviz"
                  emptyLabel="Nicio peșteră selectată"
                  searchPlaceholder="Caută peșteră…"
                  options={avizSelectOptions}
                  value={selectedAvizIds.map(String)}
                  onChange={handleAvizSelectionChange}
                />
                <FieldDescription>
                  Precompletată peștera de pe rândul unde ai apăsat email. Poți bifa și alte cavități
                  din avizul {triggerEntry.an}; mesajul se actualizează automat.
                </FieldDescription>
              </Field>

              <Field data-invalid={Boolean(state?.fieldErrors?.autor) || undefined}>
                <FieldLabel htmlFor="aviz-cerere-autor">Autor cerere</FieldLabel>
                <AdminSearchableSingleSelect
                  id="aviz-cerere-autor"
                  options={membriOptions}
                  selectedOptionId={autorOptionId}
                  displayValue={autor}
                  placeholder="Alege sau caută membru…"
                  disabled={pending}
                  invalid={Boolean(state?.fieldErrors?.autor)}
                  allowCustomFromSearch
                  searchPlaceholder="Caută membru…"
                  onSelectedOptionIdChange={(id) => {
                    setAutorOptionId(id);
                    const option = membriOptions.find((item) => item.id === id);
                    if (option) {
                      setAutor(option.label.slice(0, AUTOR_MAX));
                    }
                  }}
                  onCustomPick={(text) => {
                    setAutor(text.slice(0, AUTOR_MAX));
                    setAutorOptionId("");
                  }}
                />
                <FieldDescription>
                  La fel ca la „An aviz”: listă cu căutare. Poți și „Folosește …” pentru un nume
                  neînregistrat.
                </FieldDescription>
                <FieldError>{state?.fieldErrors?.autor}</FieldError>
              </Field>

              <Field data-invalid={Boolean(state?.fieldErrors?.contactUrgent) || undefined}>
                <FieldLabel htmlFor="aviz-cerere-contact">Persoană contact urgență</FieldLabel>
                <AdminSearchableSingleSelect
                  id="aviz-cerere-contact"
                  options={membriContactOptions}
                  selectedOptionId={contactMembruId}
                  displayValue={
                    membriContactOptions.find((option) => option.id === contactMembruId)?.label ??
                    ""
                  }
                  placeholder="Alege din membrii clubului…"
                  disabled={pending}
                  invalid={Boolean(state?.fieldErrors?.contactUrgent)}
                  searchPlaceholder="Caută membru…"
                  onSelectedOptionIdChange={handleContactChange}
                />
                <FieldDescription>
                  La selectare, numele complet, telefonul și emailul apar automat în mesaj.
                </FieldDescription>
                <FieldError>{state?.fieldErrors?.contactUrgent}</FieldError>
              </Field>

              <Field
                className="flex min-h-0 flex-1 flex-col"
                data-invalid={Boolean(state?.fieldErrors?.mesaj) || undefined}
              >
                <FieldLabel htmlFor="aviz-cerere-mesaj">Mesaj</FieldLabel>
                <Textarea
                  id="aviz-cerere-mesaj"
                  name="mesaj"
                  rows={10}
                  maxLength={MESAJ_MAX}
                  required
                  disabled={pending}
                  value={mesaj}
                  onChange={(event) => setMesaj(event.target.value)}
                  className="min-h-[11rem] flex-1 max-sm:min-h-[9rem] sm:min-h-[14rem]"
                />
                <FieldError>{state?.fieldErrors?.mesaj}</FieldError>
              </Field>
              </div>

              <DialogFooter className="sticky bottom-0 z-10 -mx-0 -mb-0 shrink-0 gap-2 rounded-none border-t border-border/60 bg-popover px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:justify-end">
                <DialogClose
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      disabled={pending}
                      className="h-10 w-full sm:min-w-[8.5rem] sm:w-auto"
                    />
                  }
                >
                  Închide
                </DialogClose>
                <Button
                  type="submit"
                  disabled={
                    pending || !contactMembruId || !autor.trim() || selectedAvizIds.length === 0
                  }
                  className="h-10 w-full sm:min-w-[8.5rem] sm:w-auto"
                >
                  {pending ? "Se trimite…" : "Trimite email"}
                </Button>
              </DialogFooter>
            </form>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}