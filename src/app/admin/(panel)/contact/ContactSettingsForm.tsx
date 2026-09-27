"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2Icon, PlusIcon, Trash2Icon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/admin-ui/alert-dialog";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import { Textarea } from "@/components/admin-ui/textarea";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import type { ContactPublicInfo } from "@/lib/contact-data";
import {
  deleteContactPersonAction,
  saveContactSettings,
  type ContactSettingsFormState,
} from "./actions";

function whatsappPersoanaIndex(settings: ContactPublicInfo): number {
  if (!settings.persoane.length) {
    return 0;
  }
  if (settings.whatsapp_persoana_id == null) {
    return 0;
  }
  const index = settings.persoane.findIndex((p) => p.id === settings.whatsapp_persoana_id);
  return index >= 0 ? index : 0;
}

type Row = { key: string; nume: string; telefon: string };

function initialRows(persoane: ContactPublicInfo["persoane"]): Row[] {
  if (persoane.length === 0) {
    return [{ key: "0", nume: "", telefon: "" }];
  }
  return persoane.map((p) => ({
    key: String(p.id),
    nume: p.nume,
    telefon: p.telefon,
  }));
}

function persoaneSnapshotKey(settings: ContactPublicInfo) {
  return settings.persoane.map((p) => `${p.id}:${p.nume}:${p.telefon}`).join("|");
}

function persoanaPreviewLabel(nume: string) {
  const trimmed = nume.trim();
  return trimmed || "Persoană fără nume";
}

export function ContactSettingsForm({ settings }: { settings: ContactPublicInfo }) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const formRef = useRef<HTMLFormElement>(null);
  const serverKeyRef = useRef(persoaneSnapshotKey(settings));
  const [state, formAction, pending] = useActionState<
    ContactSettingsFormState,
    FormData
  >(saveContactSettings, undefined);

  const [rows, setRows] = useState<Row[]>(() => initialRows(settings.persoane));
  const [formEpoch, setFormEpoch] = useState(0);
  const [whatsappIndex, setWhatsappIndex] = useState(() => whatsappPersoanaIndex(settings));
  const [deletePending, startDeleteTransition] = useTransition();

  useEffect(() => {
    const nextKey = persoaneSnapshotKey(settings);
    if (nextKey === serverKeyRef.current) {
      return;
    }
    serverKeyRef.current = nextKey;
    setRows(initialRows(settings.persoane));
    setWhatsappIndex(whatsappPersoanaIndex(settings));
    setFormEpoch((epoch) => epoch + 1);
  }, [settings]);

  useEffect(() => {
    if (state?.success) {
      router.refresh();
      toast({
        title: "Contact salvat",
        description: "Setările sunt vizibile pe site.",
        variant: "success",
      });
    }
  }, [state?.success, router, toast]);

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut salva", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  useEffect(() => {
    const fieldErrors = state?.fieldErrors;
    if (!fieldErrors) {
      return;
    }
    const message =
      fieldErrors.persoane ??
      fieldErrors.email_public ??
      fieldErrors.whatsapp ??
      fieldErrors.whatsapp_mesaj;
    if (message) {
      toast({ title: "Verifică formularul", description: message, variant: "error" });
    }
  }, [state?.fieldErrors, toast]);

  const addRow = () => {
    setRows((current) => [...current, { key: `new-${Date.now()}`, nume: "", telefon: "" }]);
  };

  const confirmDeleteRow = (index: number, nume: string) => {
    const form = formRef.current;
    if (!form || rows.length <= 1) {
      return;
    }

    const formData = new FormData(form);
    formData.set("remove_index", String(index));

    startDeleteTransition(() => {
      void deleteContactPersonAction(formData).then((result) => {
        if (result?.success) {
          router.refresh();
          toast({
            title: "Persoană ștearsă",
            description: `„${persoanaPreviewLabel(nume)}” a fost eliminată de pe site.`,
            variant: "success",
          });
          return;
        }
        if (result?.fieldErrors) {
          const message =
            result.fieldErrors.persoane ??
            result.fieldErrors.email_public ??
            result.fieldErrors.whatsapp ??
            result.fieldErrors.whatsapp_mesaj;
          if (message) {
            toast({ title: "Nu s-a putut șterge", description: message, variant: "error" });
          }
          return;
        }
        if (result?.error) {
          toast({ title: "Nu s-a putut șterge", description: result.error, variant: "error" });
        }
      });
    });
  };

  return (
    <form ref={formRef} action={formAction}>
      <FieldGroup className="gap-8">
        <Field data-invalid={Boolean(state?.fieldErrors?.email_public) || undefined}>
          <FieldLabel htmlFor="email_public">Email afișat pe site</FieldLabel>
          <FieldDescription>
            Link mailto și textul din coloana verde de pe pagina Contact.
          </FieldDescription>
          <Input
            id="email_public"
            name="email_public"
            type="email"
            required
            defaultValue={settings.email}
            key={`email-${formEpoch}`}
          />
          {state?.fieldErrors?.email_public ? (
            <FieldError>{state.fieldErrors.email_public}</FieldError>
          ) : null}
        </Field>

        <div>
          <FieldLabel>Persoane de contact (telefon)</FieldLabel>
          <FieldDescription className="mb-4">
            Numele și numerele din secțiunea „Sau sună-ne direct”.
          </FieldDescription>

          <ul className="space-y-4">
            {rows.map((row, index) => (
              <li
                key={`${row.key}-${formEpoch}`}
                className="grid gap-3 rounded-xl border border-border/60 bg-muted/20 p-4 sm:grid-cols-[1fr_1fr_auto]"
              >
                <Field>
                  <FieldLabel htmlFor={`persoana-nume-${row.key}`} className="text-xs">
                    Nume {index + 1}
                  </FieldLabel>
                  <Input
                    id={`persoana-nume-${row.key}`}
                    name="persoana_nume"
                    defaultValue={row.nume}
                    placeholder="Ex. Maria Popescu"
                    required={rows.length === 1}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor={`persoana-tel-${row.key}`} className="text-xs">
                    Telefon
                  </FieldLabel>
                  <Input
                    id={`persoana-tel-${row.key}`}
                    name="persoana_telefon"
                    type="tel"
                    defaultValue={row.telefon}
                    placeholder="07xx xxx xxx"
                    autoComplete="tel"
                    required={rows.length === 1}
                  />
                </Field>
                <div className="flex items-end pb-0.5">
                  <AlertDialog>
                    <AlertDialogTrigger
                      render={
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          disabled={rows.length <= 1 || deletePending}
                          aria-label={`Șterge persoana: ${persoanaPreviewLabel(row.nume)}`}
                        />
                      }
                    >
                      {deletePending ? (
                        <Loader2Icon className="size-4 animate-spin" aria-hidden />
                      ) : (
                        <Trash2Icon className="size-4" />
                      )}
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Ștergi această persoană?</AlertDialogTitle>
                        <AlertDialogDescription>
                          „{persoanaPreviewLabel(row.nume)}” va fi eliminată definitiv de pe site.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Renunță</AlertDialogCancel>
                        <AlertDialogAction
                          type="button"
                          variant="destructive"
                          onClick={() => confirmDeleteRow(index, row.nume)}
                        >
                          Șterge
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </li>
            ))}
          </ul>

          <Button type="button" variant="outline" size="sm" className="mt-4" onClick={addRow}>
            <PlusIcon className="size-4" />
            Adaugă persoană
          </Button>

          {state?.fieldErrors?.persoane ? (
            <FieldError className="mt-3">{state.fieldErrors.persoane}</FieldError>
          ) : null}
        </div>

        <div className="rounded-xl border border-border/60 bg-muted/15 p-5">
          <FieldLabel htmlFor="whatsapp_persoana_index">WhatsApp (header și footer)</FieldLabel>
          <FieldDescription className="mb-4">
            Iconița WhatsApp deschide chat cu numărul ales și mesajul precompletat.
          </FieldDescription>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(state?.fieldErrors?.whatsapp) || undefined}>
              <FieldLabel htmlFor="whatsapp_persoana_index" className="text-xs">
                Număr de contact
              </FieldLabel>
              <select
                id="whatsapp_persoana_index"
                name="whatsapp_persoana_index"
                value={String(Math.min(whatsappIndex, Math.max(0, rows.length - 1)))}
                onChange={(event) => setWhatsappIndex(Number(event.target.value))}
                className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {rows.map((row, index) => (
                  <option key={row.key} value={index}>
                    {row.nume || `Persoana ${index + 1}`} — {row.telefon || "…"}
                  </option>
                ))}
              </select>
              {state?.fieldErrors?.whatsapp ? (
                <FieldError>{state.fieldErrors.whatsapp}</FieldError>
              ) : null}
            </Field>

            <Field data-invalid={Boolean(state?.fieldErrors?.whatsapp_mesaj) || undefined}>
              <FieldLabel htmlFor="whatsapp_mesaj" className="text-xs">
                Mesaj standard
              </FieldLabel>
              <Textarea
                id="whatsapp_mesaj"
                name="whatsapp_mesaj"
                rows={4}
                defaultValue={settings.whatsapp_mesaj}
                key={`wa-msg-${formEpoch}`}
                placeholder="Bună! Aș vrea să aflu mai multe despre club…"
              />
              {state?.fieldErrors?.whatsapp_mesaj ? (
                <FieldError>{state.fieldErrors.whatsapp_mesaj}</FieldError>
              ) : null}
            </Field>
          </div>
        </div>

        <Button type="submit" disabled={pending || deletePending}>
          {pending ? "Se salvează…" : "Salvează contact"}
        </Button>
      </FieldGroup>
    </form>
  );
}
