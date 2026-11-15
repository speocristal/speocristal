"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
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
import {
  CheckCircle2Icon,
  MailIcon,
  MapPinIcon,
  MessageSquareTextIcon,
  SendIcon,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/admin-ui/alert-dialog";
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
  avizAn: number;
  requestToken: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  membriOptions: MembruPickerOption[];
  membriContactOptions: MembruContactPickerOption[];
  defaultAutor: string;
};

function formatContactUrgentSummary(options: MembruContactPickerOption[]): string {
  return options
    .map((option) => {
      const tel = option.telefon?.trim() || "—";
      return `${option.label} · ${tel} · ${option.email}`;
    })
    .join("; ");
}

function normalizePickerLabel(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function autorOptionIdForLabel(
  label: string,
  options: MembruPickerOption[],
): string {
  const normalized = normalizePickerLabel(label);
  if (!normalized) {
    return "";
  }
  return (
    options.find(
      (option) => normalizePickerLabel(option.label) === normalized,
    )?.id ?? ""
  );
}

export function AvizeCerereEmailDialog({
  triggerEntry,
  avizEntries,
  avizAn,
  requestToken,
  open,
  onOpenChange,
  membriOptions,
  membriContactOptions,
  defaultAutor,
}: AvizeCerereEmailDialogProps) {
  const initialAvizIds = triggerEntry ? [triggerEntry.id] : [];
  const initialRows = avizEntries.filter((row) => initialAvizIds.includes(row.id));
  const defaultContact = membriContactOptions.find(
    (option) => normalizePickerLabel(option.label) === "alina pitic",
  );
  const initialContacts = defaultContact ? [contactFromMembruOption(defaultContact)] : [];

  const { toast } = useAdminToast();
  const [state, formAction, pending] = useActionState(
    sendAvizCerereEmailAction,
    undefined as AvizCerereFormState,
  );
  const [mesaj, setMesaj] = useState(() =>
    upsertAvizCerereContactInMesaj(
      buildAvizCerereMesajDefault(initialRows),
      initialContacts,
    ),
  );
  const [autor, setAutor] = useState(defaultAutor);
  const [autorOptionId, setAutorOptionId] = useState(() =>
    autorOptionIdForLabel(defaultAutor, membriOptions),
  );
  const [contactMembruIds, setContactMembruIds] = useState<string[]>(
    defaultContact ? [defaultContact.id] : [],
  );
  const [selectedAvizIds, setSelectedAvizIds] = useState<number[]>(initialAvizIds);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const avizSelectOptions = useMemo(
    () =>
      sortAvizCerereEntries(avizEntries).map((row) => ({
        id: String(row.id),
        label: row.denumire_cavitate,
      })),
    [avizEntries],
  );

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
        description: state.warning ?? "Emailul a fost expediat, iar intrările au fost actualizate.",
        variant: state.warning ? "error" : "success",
      });
      onOpenChange(false);
    }
  }, [state, toast, onOpenChange]);

  const handleContactsChange = (ids: string[]) => {
    setContactMembruIds(ids);
    const options = membriContactOptions.filter((option) => ids.includes(option.id));
    const contacts = options.map(contactFromMembruOption);
    setMesaj((current) => upsertAvizCerereContactInMesaj(current, contacts));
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
  const selectedContactOptions = useMemo(
    () => membriContactOptions.filter((option) => contactMembruIds.includes(option.id)),
    [membriContactOptions, contactMembruIds],
  );
  const contactUrgentSummary = formatContactUrgentSummary(selectedContactOptions);

  const dialogTitle = useMemo(() => {
    if (selectedRows.length === 0) {
      return "Cerere email nouă";
    }
    if (selectedRows.length === 1) {
      const name = selectedRows[0].denumire_cavitate;
      return `Cerere email — ${name}`;
    }
    return `Cerere email — ${selectedRows.length} peșteri (aviz ${avizAn})`;
  }, [avizAn, selectedRows]);

  const primaryAvizId = selectedAvizIds[0] ?? triggerEntry?.id ?? 0;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "flex flex-col gap-0 overflow-hidden p-0",
          "max-sm:fixed max-sm:inset-0 max-sm:top-0 max-sm:left-0 max-sm:h-dvh max-sm:max-h-dvh max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:ring-0",
          "sm:h-[80vh] sm:max-h-[80vh] sm:max-w-3xl",
        )}
      >
        {confirmOpen ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-40 bg-black/50"
          />
        ) : null}
        {open ? (
          <>
            <DialogHeader className="relative sticky top-0 z-10 shrink-0 border-b border-border/60 bg-gradient-to-br from-primary/10 via-popover to-popover px-5 py-5 pr-14 sm:px-6 sm:py-6 sm:pr-16">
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
              <div className="flex items-start gap-3.5 text-left">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                  <MailIcon className="size-5" aria-hidden />
                </div>
                <div className="min-w-0 space-y-1">
                  <DialogTitle className="text-left text-base leading-snug sm:text-lg">
                    {dialogTitle}
                  </DialogTitle>
                  <DialogDescription className="text-left">
                    Pregătește și verifică solicitarea. Emailul va fi trimis la
                    galdaniel9620@gmail.com, cu Speo Cristal în CC.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <form
              ref={formRef}
              action={formAction}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <input type="hidden" name="avizId" value={primaryAvizId} readOnly />
              <input type="hidden" name="avizIds" value={JSON.stringify(selectedAvizIds)} readOnly />
              <input type="hidden" name="autor" value={autor} required readOnly />
              <input type="hidden" name="contactUrgent" value={contactUrgentSummary} readOnly />
              <input
                type="hidden"
                name="contacteJson"
                value={JSON.stringify(selectedContactOptions.map(contactFromMembruOption))}
                readOnly
              />
              <input type="hidden" name="requestToken" value={requestToken} readOnly />

              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-muted/20 px-4 py-4 sm:px-6 sm:py-5">
                <section className="rounded-xl border border-border/60 bg-background p-4 shadow-xs">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <MapPinIcon className="size-4" aria-hidden />
                    </div>
                    <div>
                      <h3 className="font-medium">Detaliile solicitării</h3>
                      <p className="text-xs text-muted-foreground">
                        Alege peșterile și persoanele responsabile.
                      </p>
                    </div>
                  </div>
                  <div className="grid gap-5">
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
                      <FieldError>{state?.fieldErrors?.autor}</FieldError>
                    </Field>

                    <Field data-invalid={Boolean(state?.fieldErrors?.contactUrgent) || undefined}>
                      <RapoarteListFilterMultiSelect
                        id="aviz-cerere-contact"
                        label="Contacte urgență"
                        emptyLabel="Alege din membrii clubului…"
                        searchPlaceholder="Caută membru…"
                        options={membriContactOptions}
                        value={contactMembruIds}
                        onChange={handleContactsChange}
                      />
                      <FieldError>{state?.fieldErrors?.contactUrgent}</FieldError>
                    </Field>
                  </div>
                </section>

                <section className="rounded-xl border border-border/60 bg-background p-4 shadow-xs">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <MessageSquareTextIcon className="size-4" aria-hidden />
                      </div>
                      <div>
                        <h3 className="font-medium">Mesajul emailului</h3>
                        <p className="text-xs text-muted-foreground">
                          Conținutul poate fi editat înainte de trimitere.
                        </p>
                      </div>
                    </div>
                    {contactMembruIds.length > 0 && selectedAvizIds.length > 0 ? (
                      <span className="hidden items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 sm:inline-flex dark:text-emerald-400">
                        <CheckCircle2Icon className="size-3.5" aria-hidden />
                        Complet
                      </span>
                    ) : null}
                  </div>
                  <Field
                    className="flex min-h-0 flex-1 flex-col"
                    data-invalid={Boolean(state?.fieldErrors?.mesaj) || undefined}
                  >
                    <FieldLabel htmlFor="aviz-cerere-mesaj" className="sr-only">
                      Mesaj
                    </FieldLabel>
                    <Textarea
                      id="aviz-cerere-mesaj"
                      name="mesaj"
                      rows={10}
                      maxLength={MESAJ_MAX}
                      required
                      disabled={pending}
                      value={mesaj}
                      onChange={(event) => setMesaj(event.target.value)}
                      className="min-h-[13rem] flex-1 resize-y bg-muted/15 leading-relaxed sm:min-h-[16rem]"
                    />
                    <FieldError>{state?.fieldErrors?.mesaj}</FieldError>
                  </Field>
                </section>
              </div>

              <DialogFooter className="sticky bottom-0 z-10 -mx-0 -mb-0 shrink-0 rounded-none border-t border-border/60 bg-background/95 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur sm:px-6">
                <div className="grid w-full grid-cols-2 gap-3">
                  <DialogClose
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        disabled={pending}
                        className="h-10 w-full"
                      />
                    }
                  >
                    Închide
                  </DialogClose>
                  <Button
                    type="button"
                    disabled={
                      pending ||
                      contactMembruIds.length === 0 ||
                      !autor.trim() ||
                      selectedAvizIds.length === 0 ||
                      !requestToken
                    }
                    className="h-10 w-full shadow-sm"
                    onClick={() => setConfirmOpen(true)}
                  >
                    <SendIcon className="size-4" aria-hidden />
                    {pending ? "Se trimite…" : "Trimite email"}
                  </Button>
                </div>
              </DialogFooter>
            </form>

            <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
              <AlertDialogContent
                size="sm"
                overlayClassName="!bg-black/50 !backdrop-blur-none"
              >
                <AlertDialogHeader>
                  <AlertDialogMedia>
                    <SendIcon aria-hidden />
                  </AlertDialogMedia>
                  <AlertDialogTitle>Ești sigur?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Cererea va fi trimisă la galdaniel9620@gmail.com, cu speocristal@gmail.com în
                    CC, și nu mai poate fi retrasă.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={pending}>Înapoi</AlertDialogCancel>
                  <AlertDialogAction
                    type="button"
                    disabled={pending}
                    onClick={() => {
                      setConfirmOpen(false);
                      formRef.current?.requestSubmit();
                    }}
                  >
                    <SendIcon className="size-4" aria-hidden />
                    Da, trimite
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}