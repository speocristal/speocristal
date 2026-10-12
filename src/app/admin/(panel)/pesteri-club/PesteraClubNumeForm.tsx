"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import { PESTERI_CLUB_ADMIN_PATH, PESTERI_CLUB_LIMITS } from "@/lib/pesteri-club";
import type { PesteraClubFormState } from "./actions";

type PesteraClubNumeFormProps = {
  action: (
    previous: PesteraClubFormState,
    formData: FormData,
  ) => Promise<PesteraClubFormState>;
  defaultNume?: string;
  submitLabel: string;
  cancelHref?: string;
};

export function PesteraClubNumeForm({
  action,
  defaultNume = "",
  submitLabel,
  cancelHref = PESTERI_CLUB_ADMIN_PATH,
}: PesteraClubNumeFormProps) {
  const { toast } = useAdminToast();
  const [state, formAction, pending] = useActionState(action, undefined);
  const errors = state?.fieldErrors;
  const nume = state?.values?.nume ?? defaultNume;

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut salva", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  return (
    <form action={formAction}>
      <FieldGroup>
        <Field data-invalid={Boolean(errors?.nume) || undefined}>
          <FieldLabel htmlFor="nume">Nume peșteră</FieldLabel>
          <Input
            id="nume"
            name="nume"
            type="text"
            maxLength={PESTERI_CLUB_LIMITS.nume}
            required
            autoFocus
            defaultValue={nume}
            aria-invalid={Boolean(errors?.nume)}
          />
          {errors?.nume ? <FieldError>{errors.nume}</FieldError> : null}
        </Field>

        <div className="flex flex-wrap items-center gap-2 border-t pt-6">
          <Button type="submit" disabled={pending}>
            {pending ? "Se salvează…" : submitLabel}
          </Button>
          <Button variant="ghost" nativeButton={false} render={<Link href={cancelHref} />}>
            Renunță
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
