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
import type { NoutateEntry } from "@/lib/noutati";
import type { NoutateFormState } from "./actions";

type NoutateFormProps = {
  action: (
    previous: NoutateFormState,
    formData: FormData,
  ) => Promise<NoutateFormState>;
  entry?: NoutateEntry;
  submitLabel: string;
};

export function NoutateForm({ action, entry, submitLabel }: NoutateFormProps) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const errors = state?.fieldErrors;

  const values = state?.values ?? {
    titlu: entry?.titlu ?? "",
    descriere: entry?.descriere ?? "",
  };

  return (
    <form action={formAction}>
      <FieldGroup>
        <Field data-invalid={Boolean(errors?.titlu) || undefined}>
          <FieldLabel htmlFor="titlu">Titlu</FieldLabel>
          <Input
            id="titlu"
            name="titlu"
            type="text"
            maxLength={200}
            required
            defaultValue={values.titlu}
            aria-invalid={Boolean(errors?.titlu)}
          />
          {errors?.titlu ? (
            <FieldError>{errors.titlu}</FieldError>
          ) : (
            <FieldDescription>Titlul noutății, maxim 200 caractere.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors?.descriere) || undefined}>
          <FieldLabel htmlFor="descriere">Descriere</FieldLabel>
          <Textarea
            id="descriere"
            name="descriere"
            required
            rows={12}
            defaultValue={values.descriere}
            aria-invalid={Boolean(errors?.descriere)}
            className="min-h-48 font-sans leading-6"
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
            render={<Link href="/admin/noutati" />}
          >
            Renunță
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
