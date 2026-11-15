"use client";

import { type FormEvent, useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircleIcon, CheckIcon } from "lucide-react";
import {
  updateOwnProfile,
  type UpdateOwnProfileState,
} from "@/app/admin/actions";
import { Button } from "@/components/admin-ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/admin-ui/alert-dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";

export function UserProfileContactForm({
  formKey,
  statusLabel,
  prenume,
  nume,
  telefon,
  canEdit,
  embedded = false,
}: {
  formKey: string;
  statusLabel: string | null;
  prenume: string;
  nume: string;
  telefon: string;
  canEdit: boolean;
  /** Fără chenar propriu — secțiune într-un panel mai mare. */
  embedded?: boolean;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const allowSubmitRef = useRef(false);
  const [resetNonce, setResetNonce] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [state, action, pending] = useActionState(
    updateOwnProfile,
    undefined as UpdateOwnProfileState,
  );

  useEffect(() => {
    if (state?.success) {
      allowSubmitRef.current = false;
      router.refresh();
    }
  }, [state?.success, router]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!canEdit) {
      event.preventDefault();
      return;
    }
    if (!allowSubmitRef.current) {
      event.preventDefault();
      setConfirmOpen(true);
    } else {
      allowSubmitRef.current = false;
    }
  };

  const confirmSave = () => {
    setConfirmOpen(false);
    allowSubmitRef.current = true;
    formRef.current?.requestSubmit();
  };

  const cancelChanges = () => {
    allowSubmitRef.current = false;
    setResetNonce((n) => n + 1);
  };

  return (
    <>
      <form
        ref={formRef}
        key={`${formKey}|${resetNonce}`}
        action={canEdit ? action : undefined}
        onSubmit={handleSubmit}
        className={embedded ? undefined : "admin-form-panel max-w-2xl rounded-2xl border p-4 sm:p-6"}
      >
        <FieldGroup>
          {statusLabel ? (
            <dl className="mb-2 space-y-0 border-b border-border/60 pb-4">
              <div className="grid gap-1 py-2 sm:grid-cols-[7rem_1fr] sm:gap-4">
                <dt className="text-sm font-medium text-muted-foreground">Status</dt>
                <dd className="text-sm">{statusLabel}</dd>
              </div>
            </dl>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="profile-prenume">Prenume</FieldLabel>
              <Input
                id="profile-prenume"
                name="prenume"
                defaultValue={prenume}
                autoComplete="given-name"
                required={canEdit}
                readOnly={!canEdit}
                disabled={!canEdit}
              />
              {state?.fieldErrors?.prenume ? (
                <FieldError>{state.fieldErrors.prenume}</FieldError>
              ) : null}
            </Field>
            <Field>
              <FieldLabel htmlFor="profile-nume">Nume</FieldLabel>
              <Input
                id="profile-nume"
                name="nume"
                defaultValue={nume}
                autoComplete="family-name"
                required={canEdit}
                readOnly={!canEdit}
                disabled={!canEdit}
              />
              {state?.fieldErrors?.nume ? (
                <FieldError>{state.fieldErrors.nume}</FieldError>
              ) : null}
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="profile-telefon">Telefon</FieldLabel>
            <Input
              id="profile-telefon"
              name="telefon"
              type="tel"
              defaultValue={telefon}
              autoComplete="tel"
              required={canEdit}
              readOnly={!canEdit}
              disabled={!canEdit}
            />
            {state?.fieldErrors?.telefon ? (
              <FieldError>{state.fieldErrors.telefon}</FieldError>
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
              Datele au fost salvate.
            </p>
          ) : null}

          {canEdit ? (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Button type="submit" disabled={pending}>
                {pending ? "Se salvează…" : "Salvează"}
              </Button>
              <Button type="button" variant="outline" disabled={pending} onClick={cancelChanges}>
                Renunță
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Prenumele, numele și telefonul pot fi modificate când contul de membru este activ.
            </p>
          )}
        </FieldGroup>
      </form>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Salvezi datele de contact?</AlertDialogTitle>
            <AlertDialogDescription>
              Prenumele, numele și telefonul actualizate vor apărea în lista membrilor clubului.
              Confirmă doar dacă informațiile sunt corecte.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Nu</AlertDialogCancel>
            <AlertDialogAction onClick={confirmSave}>Da, salvează</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}