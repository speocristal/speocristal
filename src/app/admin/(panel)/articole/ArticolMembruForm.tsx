"use client";

import { useActionState, useEffect, useState } from "react";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import Link from "next/link";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import { Textarea } from "@/components/admin-ui/textarea";
import { entryFormSyncKey } from "@/app/admin/_lib/entry-form-sync-key";
import { YoutubeGalerieEditor } from "@/app/admin/_components/YoutubeGalerieEditor";
import { galerieVideoFromDb } from "@/lib/galerie-video";
import type { MembruPickerOption } from "@/lib/member/picker";
import {
  ARTICOLE_MEMBRU_ADMIN_PATH,
  ARTICOLE_MEMBRU_LIMITS,
  type ArticolMembruEntry,
} from "@/lib/articol-membru";
import { RichTextEditor } from "../rapoarte/RichTextEditor";
import type { PesteraClubOption } from "../rapoarte/PesteriClubMultiSelect";
import type { ArticolMembruFormState } from "./actions";
import { GalerieUploader } from "./GalerieUploader";
import { ArticolIntocmitSelect, ArticolPesteriClubSelect } from "./ArticolMembruFormPickers";

type ArticolMembruFormProps = {
  action: (
    previous: ArticolMembruFormState,
    formData: FormData,
  ) => Promise<ArticolMembruFormState>;
  entry?: ArticolMembruEntry;
  defaultIntocmit?: string;
  submitLabel: string;
  cancelHref?: string;
  pesteriClubOptions: PesteraClubOption[];
  defaultPesteriClubIds?: number[];
  membriOptions?: MembruPickerOption[];
};

function valuesFromEntry(entry: ArticolMembruEntry) {
  return {
    titlu: entry.titlu,
    intocmit: entry.intocmit,
    dataArticol: entry.data_articol,
    continut: entry.continut,
    galerie: entry.galerie ?? [],
    videouriYoutube: galerieVideoFromDb(entry.videouri_youtube),
    pesteriClubIds: [] as number[],
    referinteText: entry.referinte_text ?? "",
  };
}

export function ArticolMembruForm({
  action,
  entry,
  defaultIntocmit = "",
  submitLabel,
  cancelHref,
  pesteriClubOptions,
  defaultPesteriClubIds = [],
  membriOptions = [],
}: ArticolMembruFormProps) {
  const { toast } = useAdminToast();
  const [state, formAction, pending] = useActionState(action, undefined);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const errors = state?.fieldErrors;

  const values =
    state?.values ??
    (entry
      ? { ...valuesFromEntry(entry), pesteriClubIds: defaultPesteriClubIds }
      : {
          titlu: "",
          intocmit: defaultIntocmit,
          dataArticol: "",
          continut: "",
          galerie: [] as string[],
          videouriYoutube: [] as { id: string; descriere: string }[],
          pesteriClubIds: defaultPesteriClubIds,
          referinteText: "",
        });

  const syncKey = entryFormSyncKey(entry);
  const fieldsKey = state?.values ? JSON.stringify(state.values) : syncKey;
  const cancelTo =
    cancelHref ??
    (entry
      ? `${ARTICOLE_MEMBRU_ADMIN_PATH}/${entry.id}`
      : ARTICOLE_MEMBRU_ADMIN_PATH);

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut salva", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  useEffect(() => {
    if (!errors) return;
    const message = Object.values(errors).find((value) => typeof value === "string" && value);
    if (message) {
      toast({ title: "Verifică formularul", description: message, variant: "error" });
    }
  }, [errors, toast]);

  useEffect(() => {
    if (uploadError) {
      toast({ title: "Problemă la încărcare", description: uploadError, variant: "error" });
    }
  }, [uploadError, toast]);

  return (
    <form action={formAction}>
      <FieldGroup key={fieldsKey}>
        <Field data-invalid={Boolean(errors?.titlu) || undefined}>
          <FieldLabel htmlFor="titlu">Titlu</FieldLabel>
          <Input
            id="titlu"
            name="titlu"
            maxLength={ARTICOLE_MEMBRU_LIMITS.titlu}
            required
            autoFocus={!entry}
            defaultValue={values.titlu}
            disabled={pending}
          />
          <FieldError>{errors?.titlu}</FieldError>
        </Field>

        <Field data-invalid={Boolean(errors?.intocmit) || undefined}>
          <FieldLabel htmlFor="intocmit">Întocmit</FieldLabel>
          <ArticolIntocmitSelect
            key={`intocmit-${fieldsKey}`}
            options={membriOptions}
            id="intocmit"
            name="intocmit"
            maxLength={ARTICOLE_MEMBRU_LIMITS.intocmit}
            required
            defaultValue={values.intocmit}
            invalid={Boolean(errors?.intocmit)}
            error={errors?.intocmit}
          />
        </Field>

        <Field data-invalid={Boolean(errors?.dataArticol) || undefined}>
          <FieldLabel htmlFor="dataArticol">Data</FieldLabel>
          <Input
            id="dataArticol"
            name="dataArticol"
            type="date"
            required
            defaultValue={values.dataArticol}
            className="w-fit"
            disabled={pending}
          />
          <FieldError>{errors?.dataArticol}</FieldError>
        </Field>

        <Field data-invalid={Boolean(errors?.continut) || undefined}>
          <FieldLabel htmlFor="continut">Text</FieldLabel>
          <RichTextEditor
            key={`continut-${fieldsKey}`}
            id="continut"
            name="continut"
            defaultValue={values.continut}
            onUploadError={setUploadError}
          />
          <FieldError>{errors?.continut}</FieldError>
        </Field>

        <Field data-invalid={Boolean(errors?.pesteriClubIds) || undefined}>
          <ArticolPesteriClubSelect
            key={`pesteri-${fieldsKey}`}
            name="pesteriClubIds"
            options={pesteriClubOptions}
            defaultValue={values.pesteriClubIds}
            error={errors?.pesteriClubIds}
          />
        </Field>

        <Field data-invalid={Boolean(errors?.referinteText) || undefined}>
          <FieldLabel htmlFor="referinteText">Referințe</FieldLabel>
          <FieldDescription>
            Cărți, articole, surse — câte o referință pe rând (opțional).
          </FieldDescription>
          <Textarea
            id="referinteText"
            name="referinteText"
            rows={5}
            maxLength={ARTICOLE_MEMBRU_LIMITS.referinteText}
            defaultValue={values.referinteText}
            disabled={pending}
            placeholder={"Autor, titlu, an, editură…\nAlt articol sau link bibliografic…"}
            className="mt-2"
            aria-invalid={Boolean(errors?.referinteText)}
          />
          <FieldError>{errors?.referinteText}</FieldError>
        </Field>

        <Field data-invalid={Boolean(errors?.galerie) || undefined}>
          <FieldLabel>Galerie foto</FieldLabel>
          <FieldDescription>
            Imagini pentru articol (max. {ARTICOLE_MEMBRU_LIMITS.galerie}).
          </FieldDescription>
          <GalerieUploader
            name="galerie"
            defaultValue={values.galerie}
            onError={setUploadError}
          />
          <FieldError>{errors?.galerie}</FieldError>
        </Field>

        <Field data-invalid={Boolean(errors?.videouriYoutube) || undefined}>
          <FieldLabel>Galerie video</FieldLabel>
          <YoutubeGalerieEditor
            key={`video-${fieldsKey}`}
            defaultValue={values.videouriYoutube}
            maxVideos={ARTICOLE_MEMBRU_LIMITS.videouriYoutube}
          />
          <FieldError>{errors?.videouriYoutube}</FieldError>
        </Field>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button type="submit" disabled={pending}>
            {pending ? "Se salvează…" : submitLabel}
          </Button>
          <Button
            nativeButton={false}
            variant="outline"
            render={<Link href={cancelTo} />}
          >
            Renunță
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}