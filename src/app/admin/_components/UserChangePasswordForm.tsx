"use client";

import { useActionState } from "react";
import { AlertCircleIcon, CheckIcon } from "lucide-react";
import {
  changeOwnPassword,
  type ChangeOwnPasswordState,
} from "@/app/admin/actions";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";

export function UserChangePasswordForm({ embedded = false }: { embedded?: boolean }) {
  const [state, action, pending] = useActionState(
    changeOwnPassword,
    undefined as ChangeOwnPasswordState,
  );

  return (
    <form
      action={action}
      className={
        embedded ? undefined : "admin-form-panel max-w-lg rounded-2xl border p-4 sm:p-6"
      }
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="profile-password">Parolă nouă</FieldLabel>
          <Input
            id="profile-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
          />
          {state?.fieldErrors?.password ? (
            <FieldError>{state.fieldErrors.password}</FieldError>
          ) : null}
        </Field>
        <Field>
          <FieldLabel htmlFor="profile-passwordConfirm">Confirmă parola</FieldLabel>
          <Input
            id="profile-passwordConfirm"
            name="passwordConfirm"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
          />
          {state?.fieldErrors?.passwordConfirm ? (
            <FieldError>{state.fieldErrors.passwordConfirm}</FieldError>
          ) : null}
        </Field>
        {state?.error ? (
          <FieldError className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
            <AlertCircleIcon className="size-4 shrink-0" />
            {state.error}
          </FieldError>
        ) : null}
        {state?.success ? (
          <p className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
            <CheckIcon className="size-4 shrink-0" aria-hidden />
            Parola a fost actualizată.
          </p>
        ) : null}
        <Button type="submit" disabled={pending}>
          {pending ? "Se salvează…" : "Schimbă parola"}
        </Button>
      </FieldGroup>
    </form>
  );
}
