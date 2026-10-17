"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircleIcon, CheckIcon } from "lucide-react";
import {
  updateOwnProfile,
  type UpdateOwnProfileState,
} from "@/app/admin/actions";
import { formatMembruDate } from "@/app/admin/(panel)/membri/membri-utils";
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

const readOnlyFieldClass = "bg-muted/30 text-foreground read-only:cursor-default";

export function UserProfileContactForm({
  formKey,
  statusLabel,
  cerutLa,
  aprobatLa,
  prenume,
  nume,
  telefon,
  canEdit,
}: {
  formKey: string;
  statusLabel: string | null;
  cerutLa: string | null;
  aprobatLa: string | null;
  prenume: string;
  nume: string;
  telefon: string;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [state, action, pending] = useActionState(
    updateOwnProfile,
    undefined as UpdateOwnProfileState,
  );

  const isEmpty = !prenume.trim() && !nume.trim() && !telefon.trim();

  const cancelEdit = () => {
    setIsEditing(false);
  };

  const startEdit = () => {
    setConfirmOpen(false);
    setIsEditing(true);
  };

  const handleModifyClick = () => {
    if (isEmpty) {
      setIsEditing(true);
      return;
    }
    setConfirmOpen(true);
  };

  useEffect(() => {
    if (state?.success) {
      setIsEditing(false);
      router.refresh();
    }
  }, [state?.success, router]);

  const fieldsReadOnly = !isEditing || !canEdit;

  return (
    <>
      <form
        key={formKey}
        action={isEditing && canEdit ? action : undefined}
        className="admin-form-panel max-w-2xl rounded-2xl border p-4 sm:p-6"
      >
        <FieldGroup>
          {(statusLabel || cerutLa || aprobatLa) && fieldsReadOnly ? (
            <dl className="mb-2 space-y-0 border-b border-border/60 pb-4">
              {statusLabel ? (
                <div className="grid gap-1 py-2 sm:grid-cols-[7rem_1fr] sm:gap-4">
                  <dt className="text-sm font-medium text-muted-foreground">Status</dt>
                  <dd className="text-sm">{statusLabel}</dd>
                </div>
              ) : null}
              {cerutLa ? (
                <div className="grid gap-1 py-2 sm:grid-cols-[7rem_1fr] sm:gap-4">
                  <dt className="text-sm font-medium text-muted-foreground">Înregistrat</dt>
                  <dd className="text-sm">{formatMembruDate(cerutLa)}</dd>
                </div>
              ) : null}
              {aprobatLa ? (
                <div className="grid gap-1 py-2 sm:grid-cols-[7rem_1fr] sm:gap-4">
                  <dt className="text-sm font-medium text-muted-foreground">Activ din</dt>
                  <dd className="text-sm">{formatMembruDate(aprobatLa)}</dd>
                </div>
              ) : null}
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
                required={isEditing && canEdit}
                readOnly={fieldsReadOnly}
                className={fieldsReadOnly ? readOnlyFieldClass : undefined}
                autoFocus={isEditing && canEdit}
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
                required={isEditing && canEdit}
                readOnly={fieldsReadOnly}
                className={fieldsReadOnly ? readOnlyFieldClass : undefined}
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
              required={isEditing && canEdit}
              readOnly={fieldsReadOnly}
              className={fieldsReadOnly ? readOnlyFieldClass : undefined}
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

          <div className="flex flex-wrap items-center gap-2 pt-2">
            {!isEditing && canEdit ? (
              <Button type="button" variant={isEmpty ? "default" : "outline"} onClick={handleModifyClick}>
                {isEmpty ? "Completează datele" : "Modifică"}
              </Button>
            ) : null}
            {isEditing && canEdit ? (
              <>
                <Button type="submit" disabled={pending}>
                  {pending ? "Se salvează…" : "Salvează"}
                </Button>
                <Button type="button" variant="outline" disabled={pending} onClick={cancelEdit}>
                  Renunță
                </Button>
              </>
            ) : null}
          </div>

          {!canEdit ? (
            <p className="text-sm text-muted-foreground">
              Prenumele, numele și telefonul pot fi modificate când contul de membru este activ.
            </p>
          ) : null}
        </FieldGroup>
      </form>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Modifici datele de contact?</AlertDialogTitle>
            <AlertDialogDescription>
              Prenumele, numele și telefonul actualizate vor apărea în lista membrilor
              clubului. Verifică informațiile înainte de a salva.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Renunță</AlertDialogCancel>
            <AlertDialogAction onClick={startEdit}>Continuă</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
