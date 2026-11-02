"use client";

import { useActionState } from "react";
import { AlertCircleIcon } from "lucide-react";
import { completeMemberAccount, type CompleteMemberAccountState } from "../../actions";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import { PasswordInput } from "@/components/admin-ui/password-input";

export function CompleteAccountForm() {
  const [state, action, pending] = useActionState(
    completeMemberAccount,
    undefined as CompleteMemberAccountState,
  );

  return (
    <form action={action}>
      <FieldGroup>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="prenume">Prenume</FieldLabel>
            <Input id="prenume" name="prenume" autoComplete="given-name" required autoFocus />
            {state?.fieldErrors?.prenume ? (
              <FieldError>{state.fieldErrors.prenume}</FieldError>
            ) : null}
          </Field>
          <Field>
            <FieldLabel htmlFor="nume">Nume</FieldLabel>
            <Input id="nume" name="nume" autoComplete="family-name" required />
            {state?.fieldErrors?.nume ? (
              <FieldError>{state.fieldErrors.nume}</FieldError>
            ) : null}
          </Field>
        </div>
        <FieldDescription className="-mt-2 text-pretty leading-relaxed">
          Important: completează cu prenumele și numele real, nu cu porecle — așa vei apărea în
          rapoartele de tură ale clubului.
        </FieldDescription>
        <Field>
          <FieldLabel htmlFor="telefon">Telefon</FieldLabel>
          <Input
            id="telefon"
            name="telefon"
            type="tel"
            autoComplete="tel"
            required
            placeholder="07xx xxx xxx"
          />
          {state?.fieldErrors?.telefon ? (
            <FieldError>{state.fieldErrors.telefon}</FieldError>
          ) : null}
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Parolă</FieldLabel>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            required
            minLength={8}
          />
          {state?.fieldErrors?.password ? (
            <FieldError>{state.fieldErrors.password}</FieldError>
          ) : null}
        </Field>
        <Field>
          <FieldLabel htmlFor="passwordConfirm">Confirmă parola</FieldLabel>
          <PasswordInput
            id="passwordConfirm"
            name="passwordConfirm"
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
        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {pending ? "Se salvează…" : "Activează contul"}
        </Button>
      </FieldGroup>
    </form>
  );
}
