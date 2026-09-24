"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircleIcon } from "lucide-react";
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
import type { IstorieEntry } from "@/lib/istorie";
import type { IstorieFormState } from "./actions";

type IstorieFormProps = {
  action: (
    previous: IstorieFormState,
    formData: FormData,
  ) => Promise<IstorieFormState>;
  entry?: IstorieEntry;
  submitLabel: string;
};

export function IstorieForm({ action, entry, submitLabel }: IstorieFormProps) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const errors = state?.fieldErrors;

  const values = state?.values ?? {
    an: entry ? String(entry.an) : "",
    anSfarsit: entry?.an_sfarsit ? String(entry.an_sfarsit) : "",
    descriere: entry?.descriere ?? "",
  };
  // Câmpurile sunt necontrolate; când serverul returnează valorile, le remontăm
  // ca să nu schimbăm `defaultValue` pe un input deja inițializat (Base UI avertizează).
  const fieldsKey = state?.values ? JSON.stringify(state.values) : "initial";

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
          <Textarea
            id="descriere"
            name="descriere"
            required
            rows={16}
            defaultValue={values.descriere}
            aria-invalid={Boolean(errors?.descriere)}
            className="min-h-64 font-sans leading-6"
          />
          {errors?.descriere ? (
            <FieldError>{errors.descriere}</FieldError>
          ) : (
            <FieldDescription>
              Text simplu. Paragrafele se separă printr-o linie goală; rândurile
              noi sunt păstrate așa cum le scrii.
            </FieldDescription>
          )}
        </Field>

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
