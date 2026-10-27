"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircleIcon, CheckIcon } from "lucide-react";
import {
  updateOwnDescriere,
  type UpdateOwnDescriereState,
} from "@/app/admin/actions";

const DESCRIERE_MAX_LENGTH = 500;
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Textarea } from "@/components/admin-ui/textarea";

const readOnlyFieldClass = "bg-muted/30 text-foreground read-only:cursor-default";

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
  const [isEditing, setIsEditing] = useState(false);
  const [charCount, setCharCount] = useState(descriere.length);
  const [state, action, pending] = useActionState(
    updateOwnDescriere,
    undefined as UpdateOwnDescriereState,
  );

  const isEmpty = !descriere.trim();

  const cancelEdit = () => {
    setIsEditing(false);
    setCharCount(descriere.length);
  };

  const startEdit = () => {
    setIsEditing(true);
  };

  useEffect(() => {
    if (state?.success) {
      setIsEditing(false);
      router.refresh();
    }
  }, [state?.success, router]);

  const fieldsReadOnly = !isEditing || !canEdit;

  return (
    <form
      key={formKey}
      action={isEditing && canEdit ? action : undefined}
    >
      <FieldGroup>
        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="profile-descriere">Descriere</FieldLabel>
            {isEditing && canEdit ? (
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
            readOnly={fieldsReadOnly}
            className={fieldsReadOnly ? readOnlyFieldClass : undefined}
            autoFocus={isEditing && canEdit}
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

        <div className="flex flex-wrap items-center gap-2 pt-2">
          {!isEditing && canEdit ? (
            <Button type="button" variant={isEmpty ? "default" : "outline"} onClick={startEdit}>
              {isEmpty ? "Adaugă descriere" : "Modifică"}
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
            Descrierea poate fi modificată când contul de membru este activ.
          </p>
        ) : null}
      </FieldGroup>
    </form>
  );
}
