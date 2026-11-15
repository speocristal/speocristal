"use client";

import { type FormEvent, useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircleIcon, CheckIcon } from "lucide-react";
import {
  updateOwnDescriere,
  type UpdateOwnDescriereState,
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
import { Textarea } from "@/components/admin-ui/textarea";

const DESCRIERE_MAX_LENGTH = 500;

export function UserProfileDescriereForm({
  formKey,
  descriere,
  canEdit,
}: {
  formKey: string;
  descriere: string;
  canEdit: boolean;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const allowSubmitRef = useRef(false);
  const [resetNonce, setResetNonce] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [charCount, setCharCount] = useState(descriere.length);
  const [state, action, pending] = useActionState(
    updateOwnDescriere,
    undefined as UpdateOwnDescriereState,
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
    setCharCount(descriere.length);
    setResetNonce((n) => n + 1);
  };

  return (
    <>
      <form
        ref={formRef}
        key={`${formKey}|${resetNonce}`}
        action={canEdit ? action : undefined}
        onSubmit={handleSubmit}
      >
        <FieldGroup>
          <Field>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="profile-descriere">Descriere</FieldLabel>
              {canEdit ? (
                <span className="text-xs text-muted-foreground">
                  {charCount}/{DESCRIERE_MAX_LENGTH}
                </span>
              ) : null}
            </div>
            <Textarea
              id="profile-descriere"
              name="descriere"
              defaultValue={descriere}
              placeholder="Spune câteva cuvinte despre tine..."
              readOnly={!canEdit}
              disabled={!canEdit}
              rows={3}
              maxLength={DESCRIERE_MAX_LENGTH}
              onChange={(e) => setCharCount(e.target.value.length)}
            />
            {state?.fieldErrors?.descriere ? (
              <FieldError>{state.fieldErrors.descriere}</FieldError>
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
              Descrierea a fost salvată.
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
              Descrierea poate fi modificată când contul de membru este activ.
            </p>
          )}
        </FieldGroup>
      </form>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Salvezi descrierea?</AlertDialogTitle>
            <AlertDialogDescription>
              Textul va fi vizibil în lista membrilor clubului. Confirmă doar dacă ești de acord cu
              conținutul.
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