"use client";

import { useActionState, useEffect, useState } from "react";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import Link from "next/link";
import { AlertCircleIcon, XIcon } from "lucide-react";
import { GalerieUploader } from "@/app/admin/_components/GalerieUploader";
import { RichTextEditor } from "@/app/admin/_components/RichTextEditor";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import type { IstorieEntry } from "@/lib/istorie";
import { ISTORIE_LIMITS, istorieDescriereAsHtml } from "@/lib/istorie";
import type { IstorieFormState } from "./actions";
import { uploadIstorieImage } from "./upload";

type IstorieFormProps = {
  action: (
    previous: IstorieFormState,
    formData: FormData,
  ) => Promise<IstorieFormState>;
  entry?: IstorieEntry;
  submitLabel: string;
};

export function IstorieForm({ action, entry, submitLabel }: IstorieFormProps) {
  const { toast } = useAdminToast();
  const [state, formAction, pending] = useActionState(action, undefined);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const errors = state?.fieldErrors;

  const values = state?.values ?? {
    an: entry ? String(entry.an) : "",
    anSfarsit: entry?.an_sfarsit ? String(entry.an_sfarsit) : "",
    descriere: entry?.descriere ?? "",
    galerie: entry?.galerie ?? [],
  };
  // Câmpurile sunt necontrolate; când serverul returnează valorile, le remontăm
  // ca să nu schimbăm `defaultValue` pe un input deja inițializat (Base UI avertizează).
  const fieldsKey = state?.values ? JSON.stringify(state.values) : "initial";

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut salva", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  useEffect(() => {
    if (!errors) {
      return;
    }
    const message = Object.values(errors).find((value) => typeof value === "string" && value);
    if (message) {
      toast({ title: "Verifică formularul", description: message, variant: "error" });
    }
  }, [errors, toast]);

  useEffect(() => {
    if (uploadError) {
      toast({ title: "Problemă la încărcare", description: uploadError, variant: "error" });
    }
  }, [uploadError, toast]);

  return (
    <form action={formAction}>
      <FieldGroup key={fieldsKey}>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors?.an) || undefined}>
            <FieldLabel htmlFor="an">An</FieldLabel>
            <Input
              id="an"
              name="an"
              type="number"
              inputMode="numeric"
              min={1900}
              max={2100}
              required
              defaultValue={values.an}
              aria-invalid={Boolean(errors?.an)}
            />
            {errors?.an ? <FieldError>{errors.an}</FieldError> : null}
          </Field>

          <Field data-invalid={Boolean(errors?.anSfarsit) || undefined}>
            <FieldLabel htmlFor="anSfarsit">
              An de sfârșit{" "}
              <span className="font-normal text-muted-foreground">(opțional)</span>
            </FieldLabel>
            <Input
              id="anSfarsit"
              name="anSfarsit"
              type="number"
              inputMode="numeric"
              min={1900}
              max={2100}
              defaultValue={values.anSfarsit}
              aria-invalid={Boolean(errors?.anSfarsit)}
            />
            {errors?.anSfarsit ? (
              <FieldError>{errors.anSfarsit}</FieldError>
            ) : (
              <FieldDescription>
                Pentru perioade, de exemplu „1987–1991”.
              </FieldDescription>
            )}
          </Field>
        </div>

        <Field data-invalid={Boolean(errors?.descriere) || undefined}>
          <FieldLabel htmlFor="descriere">Descriere</FieldLabel>
          <RichTextEditor
            id="descriere"
            name="descriere"
            defaultValue={istorieDescriereAsHtml(values.descriere)}
            placeholder="Descrie evenimentele din această perioadă…"
            invalid={Boolean(errors?.descriere)}
            uploadImage={uploadIstorieImage}
            onUploadError={setUploadError}
          />
          {errors?.descriere ? <FieldError>{errors.descriere}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.galerie) || undefined}>
          <FieldLabel>Galerie foto</FieldLabel>
          <FieldDescription>
            Imagini pentru perioada respectivă, afișate pe cronologia publică.
          </FieldDescription>
          <GalerieUploader
            name="galerie"
            defaultValue={values.galerie}
            maxImages={ISTORIE_LIMITS.galerie}
            uploadImage={uploadIstorieImage}
            onError={setUploadError}
          />
          {errors?.galerie ? <FieldError>{errors.galerie}</FieldError> : null}
        </Field>

        {uploadError ? (
          <FieldError className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
            <AlertCircleIcon className="size-4 shrink-0" />
            <span className="flex-1">{uploadError}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Închide"
              onClick={() => setUploadError(null)}
            >
              <XIcon />
            </Button>
          </FieldError>
        ) : null}

        {state?.error ? (
          <FieldError className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
            <AlertCircleIcon className="size-4 shrink-0" />
            {state.error}
          </FieldError>
        ) : null}

        <div className="flex flex-wrap items-center gap-2 border-t pt-6">
          <Button type="submit" disabled={pending}>
            {pending ? "Se salvează…" : submitLabel}
          </Button>
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link href="/admin/istorie" />}
          >
            Renunță
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
