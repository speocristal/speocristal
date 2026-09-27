"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircleIcon, XIcon } from "lucide-react";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { RichTextEditor } from "@/app/admin/_components/RichTextEditor";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import { ISTORIE_PAGE_TITLE, type IstorieSectiuneIntroRow } from "@/lib/istorie";
import { istorieDescriereAsHtml } from "@/lib/istorie";
import { uploadIstorieImage } from "../upload";
import { saveIstorieIntroAction } from "./actions";

type IstorieIntroFormProps = {
  intro: IstorieSectiuneIntroRow;
};

export function IstorieIntroForm({ intro }: IstorieIntroFormProps) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const [state, formAction, pending] = useActionState(saveIstorieIntroAction, undefined);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const errors = state?.fieldErrors;

  const values = state?.values ?? {
    eticheta: intro.eticheta,
    titlu: intro.titlu,
    continut: intro.continut,
  };
  const fieldsKey = state?.values ? JSON.stringify(state.values) : "initial";

  useEffect(() => {
    if (state?.success) {
      router.refresh();
      toast({
        title: "Descriere salvată",
        description: `Secțiunea apare pe pagina ${ISTORIE_PAGE_TITLE}, înainte de cronologie.`,
        variant: "success",
      });
    }
  }, [state?.success, router, toast]);

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut salva", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  useEffect(() => {
    if (uploadError) {
      toast({ title: "Problemă la încărcare", description: uploadError, variant: "error" });
    }
  }, [uploadError, toast]);

  useEffect(() => {
    if (!errors) {
      return;
    }
    const message = Object.values(errors).find((value) => typeof value === "string" && value);
    if (message) {
      toast({ title: "Verifică formularul", description: message, variant: "error" });
    }
  }, [errors, toast]);

  return (
    <form action={formAction}>
      <FieldGroup key={fieldsKey} className="gap-6">
        <AdminFormPanel>
          <div>
            <h2 className="text-lg font-semibold">Secțiune descriere</h2>
            <p className="text-sm text-muted-foreground">
              Text introductiv afișat pe pagina Despre noi (/istorie), după header și înainte de cronologie.
            </p>
          </div>

          <Field data-invalid={Boolean(errors?.eticheta) || undefined}>
            <FieldLabel htmlFor="eticheta">Etichetă</FieldLabel>
            <Input
              id="eticheta"
              name="eticheta"
              defaultValue={values.eticheta}
              aria-invalid={Boolean(errors?.eticheta)}
            />
            <FieldDescription>Text mic de deasupra titlului (ex. „Înainte de cronologie”).</FieldDescription>
            {errors?.eticheta ? <FieldError>{errors.eticheta}</FieldError> : null}
          </Field>

          <Field data-invalid={Boolean(errors?.titlu) || undefined}>
            <FieldLabel htmlFor="titlu">Titlu</FieldLabel>
            <Input
              id="titlu"
              name="titlu"
              defaultValue={values.titlu}
              aria-invalid={Boolean(errors?.titlu)}
            />
            {errors?.titlu ? <FieldError>{errors.titlu}</FieldError> : null}
          </Field>

          <Field data-invalid={Boolean(errors?.continut) || undefined}>
            <FieldLabel htmlFor="continut">Descriere</FieldLabel>
            <RichTextEditor
              id="continut"
              name="continut"
              defaultValue={istorieDescriereAsHtml(values.continut)}
              placeholder="Introdu contextul paginii de istorie…"
              invalid={Boolean(errors?.continut)}
              uploadImage={uploadIstorieImage}
              onUploadError={setUploadError}
            />
            {errors?.continut ? <FieldError>{errors.continut}</FieldError> : null}
          </Field>
        </AdminFormPanel>

        {uploadError ? (
          <FieldError className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
            <AlertCircleIcon className="size-4 shrink-0" />
            <span className="flex-1">{uploadError}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Închide"
              onClick={() => setUploadError(null)}
            >
              <XIcon />
            </Button>
          </FieldError>
        ) : null}

        {state?.error ? (
          <FieldError className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
            <AlertCircleIcon className="size-4 shrink-0" />
            {state.error}
          </FieldError>
        ) : null}

        <div className="flex flex-wrap items-center gap-2 border-t pt-6">
          <Button type="submit" disabled={pending}>
            {pending ? "Se salvează…" : "Salvează descrierea"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
