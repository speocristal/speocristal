"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/admin-ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/admin-ui/field";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { saveRaportTuraCompletare, type RaportCompletareState } from "./completare-actions";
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
  hasCompletareSaved = false,
}: {
  raportId: number;
  defaultValue?: string;
  defaultGalerie?: string[];
  /** Remontează editorul după refresh. */
  formKey: string;
  revalidatePath: string;
  onSaved?: () => void;
  layout?: "standalone" | "dialog";
  hasCompletareSaved?: boolean;
}) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const bound = saveRaportTuraCompletare.bind(null, raportId, revalidatePath);
  const [state, action, pending] = useActionState(bound, undefined as RaportCompletareState);

  const hasExisting =
    hasCompletareSaved || defaultValue.replace(/<[^>]+>/g, "").trim().length > 0;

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

  const form = (
      <form action={action} className="space-y-6">
        <Field>
          <FieldLabel htmlFor={`completare-${raportId}`}>Completare</FieldLabel>
          <RichTextEditor
            key={formKey}
            id={`completare-${raportId}`}
            name="completare"
            defaultValue={defaultValue}
            onUploadError={setUploadError}
          />
          <FieldDescription>
            Apare sub descriere, cu numele tău la „Completat”.
          </FieldDescription>
        </Field>

        <Field>
          <FieldLabel>Galerie foto</FieldLabel>
          <FieldDescription>
            Aceeași galerie ca la raport — poți adăuga imagini (max. {RAPOARTE_TURA_LIMITS.galerie}).
          </FieldDescription>
          <GalerieUploader
            name="galerie"
            defaultValue={defaultGalerie}
            onError={setUploadError}
          />
        </Field>

        {uploadError ? (
          <FieldError className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
            {uploadError}
          </FieldError>
        ) : null}

        <Button type="submit" disabled={pending}>
          {pending
            ? "Se salvează…"
            : hasExisting
              ? "Actualizează completarea"
              : "Salvează completarea"}
        </Button>
      </form>
  );

  if (layout === "dialog") {
    return form;
  }

  return (
    <section className="border-t border-border/60 pt-6">
      <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {hasExisting ? "Actualizează completarea" : "Adaugă completare"}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Nu ești întocmitul acestui raport — poți adăuga text formatat și imagini în galeria raportului.
      </p>
      <div className="mt-4">{form}</div>
    </section>
  );
}
