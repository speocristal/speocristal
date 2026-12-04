"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/admin-ui/button";
import { DialogClose } from "@/components/admin-ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/admin-ui/field";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { saveRaportTuraCompletare, type RaportCompletareState } from "./completare-actions";
import { DeleteRaportTuraCompletareButton } from "./DeleteRaportTuraCompletareButton";
import { GalerieUploader } from "./GalerieUploader";
import { RichTextEditor } from "./RichTextEditor";
import { RAPOARTE_TURA_LIMITS } from "@/lib/rapoarte-tura";

export function RaportTuraCompletareForm({
  raportId,
  defaultValue = "",
  defaultGalerie = [],
  formKey,
  revalidatePath,
  onSaved,
  layout = "standalone",
  hasUserCompletare = false,
}: {
  raportId: number;
  defaultValue?: string;
  defaultGalerie?: string[];
  /** Remontează editorul după refresh. */
  formKey: string;
  revalidatePath: string;
  onSaved?: () => void;
  layout?: "standalone" | "dialog";
  hasUserCompletare?: boolean;
}) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const bound = saveRaportTuraCompletare.bind(null, raportId, revalidatePath);
  const [state, action, pending] = useActionState(bound, undefined as RaportCompletareState);

  const hasExisting = hasUserCompletare;

  useEffect(() => {
    if (state?.success) {
      toast({ title: state.success, variant: "success" });
      router.refresh();
      onSaved?.();
    }
    if (state?.error) {
      toast({ title: state.error, variant: "error" });
    }
  }, [state, toast, router, onSaved]);

  useEffect(() => {
    if (uploadError) {
      toast({ title: "Problemă la încărcare", description: uploadError, variant: "error" });
    }
  }, [uploadError, toast]);

  const fields = (
    <>
      <Field>
        <FieldLabel htmlFor={`completare-${raportId}`}>Completare</FieldLabel>
        <RichTextEditor
          key={formKey}
          id={`completare-${raportId}-${formKey}`}
          name="completare"
          defaultValue={defaultValue}
          onUploadError={setUploadError}
        />
        <FieldDescription>Apare sub descriere, cu numele tău la „Completat”.</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Galerie foto</FieldLabel>
        <FieldDescription>
          Doar imaginile tale la această completare (max. {RAPOARTE_TURA_LIMITS.completareGalerie}
          ). Cu 2+ imagini, tragi pozele pentru ordine.
        </FieldDescription>
        <GalerieUploader
          name="galerie"
          defaultValue={defaultGalerie}
          maxImages={RAPOARTE_TURA_LIMITS.completareGalerie}
          onError={setUploadError}
        />
      </Field>

      {uploadError ? (
        <FieldError className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
          {uploadError}
        </FieldError>
      ) : null}
    </>
  );

  const submitLabel = pending
    ? "Se salvează…"
    : hasExisting
      ? "Actualizează completarea"
      : "Salvează completarea";

  if (layout === "dialog") {
    return (
      <form action={action} className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 py-4">
          {fields}
        </div>
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-muted/50 px-4 py-3">
          {hasExisting ? (
            <DeleteRaportTuraCompletareButton
              raportId={raportId}
              revalidatePath={revalidatePath}
            />
          ) : (
            <span />
          )}
          <div className="flex flex-wrap items-center justify-end gap-2">
            <DialogClose render={<Button type="button" variant="outline" disabled={pending} />}>
              Anulează
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {submitLabel}
            </Button>
          </div>
        </footer>
      </form>
    );
  }

  const form = (
    <form action={action} className="space-y-6">
      {fields}
      <Button type="submit" disabled={pending}>
        {submitLabel}
      </Button>
    </form>
  );

  return (
    <section className="border-t border-border/60 pt-6">
      <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {hasExisting ? "Actualizează completarea" : "Adaugă completare"}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Nu ești întocmitul acestui raport — poți adăuga text și imagini la completarea ta personală.
      </p>
      <div className="mt-4">{form}</div>
    </section>
  );
}
