"use client";

import { useActionState } from "react";
import { AlertCircleIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import { updatePassword, type UpdatePasswordState } from "../../actions";

export function UpdatePasswordForm() {
  const [state, action, pending] = useActionState(
    updatePassword,
    undefined as UpdatePasswordState,
  );

  return (
    <form action={action}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="password">Parolă nouă</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            autoFocus
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="passwordConfirm">Confirmă parola</FieldLabel>
          <Input
            id="passwordConfirm"
            name="passwordConfirm"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
          />
        </Field>
        {state?.error ? (
          <FieldError className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
            <AlertCircleIcon className="size-4 shrink-0" />
            {state.error}
          </FieldError>
        ) : null}
        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {pending ? "Se salvează…" : "Salvează parola"}
        </Button>
      </FieldGroup>
    </form>
  );
}
