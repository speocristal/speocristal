"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircleIcon } from "lucide-react";
import { entryFormSyncKey } from "@/app/admin/_lib/entry-form-sync-key";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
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
import {
  EVENIMENTE_LIMITS,
  slugifyTitlu,
  type EvenimentEntry,
} from "@/lib/evenimente";
import { CoverUploader } from "./CoverUploader";
import { RichTextEditor } from "./RichTextEditor";
import type { EvenimentFormState } from "./actions";

type EvenimentFormProps = {
  action: (
    previous: EvenimentFormState,
    formData: FormData,
  ) => Promise<EvenimentFormState>;
  entry?: EvenimentEntry;
  submitLabel: string;
};

function timeInputValue(ora: string | undefined, fallback: string) {
  return (ora ?? fallback).slice(0, 5);
}

export function EvenimentForm({ action, entry, submitLabel }: EvenimentFormProps) {
  const { toast } = useAdminToast();
  const [state, formAction, pending] = useActionState(action, undefined);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(entry?.slug));
  const [slug, setSlug] = useState(entry?.slug ?? slugifyTitlu(entry?.titlu ?? ""));
  const errors = state?.fieldErrors;

  const values = state?.values ?? {
    titlu: entry?.titlu ?? "",
    slug: entry?.slug ?? "",
    dataInceput: entry?.data_inceput ?? "",
    oraInceput: timeInputValue(entry?.ora_inceput, "10:00"),
    dataSfarsit: entry?.data_sfarsit ?? "",
    oraSfarsit: entry?.ora_sfarsit ? timeInputValue(entry.ora_sfarsit, "") : "",
    locatie: entry?.locatie ?? "",
    rezumat: entry?.rezumat ?? "",
    descriere: entry?.descriere ?? "",
    imagineCoperta: entry?.imagine_coperta ?? "",
    publicat: entry?.publicat ?? true,
  };

  const syncKey = entryFormSyncKey(entry);
  const fieldsKey = state?.values ? JSON.stringify(state.values) : syncKey;

  useEffect(() => {
    if (state?.values) {
      return;
    }
    setSlug(entry?.slug ?? slugifyTitlu(entry?.titlu ?? ""));
    setSlugTouched(Boolean(entry?.slug));
  }, [syncKey, entry?.slug, entry?.titlu, state?.values]);

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut salva", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  useEffect(() => {
    if (uploadError) {
      toast({ title: "Problemă la încărcare", description: uploadError, variant: "error" });
    }
  }, [uploadError, toast]);

  return (
    <form action={formAction}>
      <FieldGroup key={fieldsKey}>
        {state?.error ? (
          <p className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
            {state.error}
          </p>
        ) : null}

        <Field data-invalid={Boolean(errors?.titlu) || undefined}>
          <FieldLabel htmlFor="titlu">Titlu</FieldLabel>
          <Input
            id="titlu"
            name="titlu"
            required
            maxLength={EVENIMENTE_LIMITS.titlu}
            defaultValue={values.titlu}
            onChange={(event) => {
              if (!slugTouched) {
                setSlug(slugifyTitlu(event.target.value));
              }
            }}
          />
          {errors?.titlu ? <FieldError>{errors.titlu}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.slug) || undefined}>
          <FieldLabel htmlFor="slug">Slug</FieldLabel>
          <Input
            id="slug"
            name="slug"
            required
            maxLength={EVENIMENTE_LIMITS.slug}
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value);
            }}
          />
          {errors?.slug ? (
            <FieldError>{errors.slug}</FieldError>
          ) : (
            <FieldDescription>Adresa pe site: /evenimente/{slug || "…"}</FieldDescription>
          )}
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors?.dataInceput) || undefined}>
            <FieldLabel htmlFor="dataInceput">Data început</FieldLabel>
            <Input
              id="dataInceput"
              name="dataInceput"
              type="date"
              required
              defaultValue={values.dataInceput}
              className="w-fit"
            />
            {errors?.dataInceput ? <FieldError>{errors.dataInceput}</FieldError> : null}
          </Field>
          <Field data-invalid={Boolean(errors?.oraInceput) || undefined}>
            <FieldLabel htmlFor="oraInceput">Ora început</FieldLabel>
            <Input
              id="oraInceput"
              name="oraInceput"
              type="time"
              required
              defaultValue={values.oraInceput}
              className="w-fit"
            />
            {errors?.oraInceput ? <FieldError>{errors.oraInceput}</FieldError> : null}
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors?.dataSfarsit) || undefined}>
            <FieldLabel htmlFor="dataSfarsit">Data sfârșit (opțional)</FieldLabel>
            <Input
              id="dataSfarsit"
              name="dataSfarsit"
              type="date"
              defaultValue={values.dataSfarsit}
              className="w-fit"
            />
            {errors?.dataSfarsit ? <FieldError>{errors.dataSfarsit}</FieldError> : null}
          </Field>
          <Field data-invalid={Boolean(errors?.oraSfarsit) || undefined}>
            <FieldLabel htmlFor="oraSfarsit">Ora sfârșit (opțional)</FieldLabel>
            <Input
              id="oraSfarsit"
              name="oraSfarsit"
              type="time"
              defaultValue={values.oraSfarsit}
              className="w-fit"
            />
            {errors?.oraSfarsit ? <FieldError>{errors.oraSfarsit}</FieldError> : null}
          </Field>
        </div>

        <Field data-invalid={Boolean(errors?.locatie) || undefined}>
          <FieldLabel htmlFor="locatie">Locație</FieldLabel>
          <Input
            id="locatie"
            name="locatie"
            maxLength={EVENIMENTE_LIMITS.locatie}
            defaultValue={values.locatie}
            placeholder="Ex. Peștera Vadu, Oradea, Apuseni…"
          />
          {errors?.locatie ? <FieldError>{errors.locatie}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.rezumat) || undefined}>
          <FieldLabel htmlFor="rezumat">Rezumat scurt</FieldLabel>
          <Textarea
            id="rezumat"
            name="rezumat"
            rows={3}
            maxLength={EVENIMENTE_LIMITS.rezumat}
            defaultValue={values.rezumat}
          />
          {errors?.rezumat ? (
            <FieldError>{errors.rezumat}</FieldError>
          ) : (
            <FieldDescription>Apare pe card în listă. Opțional dacă ai descriere.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors?.imagineCoperta) || undefined}>
          <FieldLabel>Imagine</FieldLabel>
          <CoverUploader
            name="imagineCoperta"
            defaultValue={values.imagineCoperta}
            onError={setUploadError}
          />
          {errors?.imagineCoperta ? <FieldError>{errors.imagineCoperta}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.descriere) || undefined}>
          <FieldLabel htmlFor="descriere">Descriere</FieldLabel>
          <RichTextEditor
            key={syncKey}
            id="descriere"
            name="descriere"
            defaultValue={values.descriere}
            invalid={Boolean(errors?.descriere)}
            onUploadError={setUploadError}
          />
          {errors?.descriere ? <FieldError>{errors.descriere}</FieldError> : null}
        </Field>

        <Field>
          <div className="flex items-start gap-3">
            <input
              id="publicat"
              name="publicat"
              type="checkbox"
              value="1"
              defaultChecked={values.publicat}
              className="mt-1 size-4 rounded border-input"
            />
            <div>
              <FieldLabel htmlFor="publicat" className="cursor-pointer">
                Publicat pe site
              </FieldLabel>
              <FieldDescription>
                Dacă debifezi, evenimentul rămâne în admin dar nu apare pe /evenimente.
              </FieldDescription>
            </div>
          </div>
        </Field>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button type="submit" disabled={pending}>
            {pending ? "Se salvează…" : submitLabel}
          </Button>
          <Button variant="ghost" nativeButton={false} render={<Link href="/admin/evenimente" />}>
            Renunță
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
