"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import { pesteraClubFisaEchipareUrls, pesteraClubHartaUrls } from "@/lib/pesteri-club-fisa";
import type { PesteraClubEntry } from "@/lib/pesteri-club";
import { PESTERI_CLUB_MAPS_LINK_MAX } from "@/lib/pesteri-club-maps";
import { PESTERI_CLUB_ADMIN_PATH, PESTERI_CLUB_LIMITS } from "@/lib/pesteri-club";
import type { PesteraClubFormState } from "./actions";
import { PesteraClubFisaUploader } from "./PesteraClubFisaUploader";
import { PesteraClubHartaUploader } from "./PesteraClubHartaUploader";

type PesteraClubEditFormProps = {
  action: (
    previous: PesteraClubFormState,
    formData: FormData,
  ) => Promise<PesteraClubFormState>;
  entry: PesteraClubEntry;
  submitLabel: string;
  cancelHref?: string;
};

function formatCoord(value: number | null) {
  if (value == null || Number.isNaN(value)) {
    return "";
  }
  return String(value);
}

export function PesteraClubEditForm({
  action,
  entry,
  submitLabel,
  cancelHref = PESTERI_CLUB_ADMIN_PATH,
}: PesteraClubEditFormProps) {
  const { toast } = useAdminToast();
  const [state, formAction, pending] = useActionState(action, undefined);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const errors = state?.fieldErrors;
  const values = state?.values;

  const nume = values?.nume ?? entry.nume;
  const latitudine = values?.latitudine ?? formatCoord(entry.latitudine);
  const longitudine = values?.longitudine ?? formatCoord(entry.longitudine);
  const googleMapsUrl = values?.googleMapsUrl ?? entry.google_maps_url ?? "";
  const fisaEchipare =
    values?.fisaEchipare ?? pesteraClubFisaEchipareUrls(entry.fisa_echipare);
  const harta = values?.harta ?? pesteraClubHartaUrls(entry.harta);

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut salva", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  useEffect(() => {
    if (uploadError) {
      toast({ title: uploadError, variant: "error" });
      setUploadError(null);
    }
  }, [uploadError, toast]);

  return (
    <form action={formAction} className="space-y-8">
      <FieldGroup>
        <Field data-invalid={Boolean(errors?.nume) || undefined}>
          <FieldLabel htmlFor="nume">Nume peșteră</FieldLabel>
          <Input
            id="nume"
            name="nume"
            type="text"
            maxLength={PESTERI_CLUB_LIMITS.nume}
            required
            autoFocus
            defaultValue={nume}
            aria-invalid={Boolean(errors?.nume)}
          />
          {errors?.nume ? <FieldError>{errors.nume}</FieldError> : null}
        </Field>
      </FieldGroup>

      <FieldGroup className="border-t border-border/60 pt-6">
        <Field data-invalid={Boolean(errors?.fisaEchipare) || undefined}>
          <FieldLabel>Fișă de echipare</FieldLabel>
          <FieldDescription>
            Opțional — imagini sau PDF (max. {PESTERI_CLUB_LIMITS.fisaEchipare}).
          </FieldDescription>
          <PesteraClubFisaUploader
            key={fisaEchipare.join("\0")}
            name="fisaEchipare"
            defaultValue={fisaEchipare}
            onError={setUploadError}
          />
          {errors?.fisaEchipare ? <FieldError>{errors.fisaEchipare}</FieldError> : null}
        </Field>
      </FieldGroup>

      <FieldGroup className="border-t border-border/60 pt-6">
        <Field>
          <FieldLabel>Locație</FieldLabel>
          <FieldDescription>
            Coordonate WGS84 și/sau link de share din Google Maps. Dacă linkul conține coordonate,
            le completăm automat la salvare.
          </FieldDescription>
        </Field>
        <Field data-invalid={Boolean(errors?.googleMapsUrl) || undefined}>
          <FieldLabel htmlFor="googleMapsUrl">Link Google Maps</FieldLabel>
          <Input
            id="googleMapsUrl"
            name="googleMapsUrl"
            type="url"
            inputMode="url"
            placeholder="https://maps.app.goo.gl/…"
            maxLength={PESTERI_CLUB_MAPS_LINK_MAX}
            defaultValue={googleMapsUrl}
            aria-invalid={Boolean(errors?.googleMapsUrl)}
          />
          {errors?.googleMapsUrl ? <FieldError>{errors.googleMapsUrl}</FieldError> : null}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors?.latitudine) || undefined}>
            <FieldLabel htmlFor="latitudine">Latitudine</FieldLabel>
            <Input
              id="latitudine"
              name="latitudine"
              type="text"
              inputMode="decimal"
              placeholder="46.9284"
              defaultValue={latitudine}
              aria-invalid={Boolean(errors?.latitudine)}
            />
            {errors?.latitudine ? <FieldError>{errors.latitudine}</FieldError> : null}
          </Field>
          <Field data-invalid={Boolean(errors?.longitudine) || undefined}>
            <FieldLabel htmlFor="longitudine">Longitudine</FieldLabel>
            <Input
              id="longitudine"
              name="longitudine"
              type="text"
              inputMode="decimal"
              placeholder="22.0451"
              defaultValue={longitudine}
              aria-invalid={Boolean(errors?.longitudine)}
            />
            {errors?.longitudine ? <FieldError>{errors.longitudine}</FieldError> : null}
          </Field>
        </div>
      </FieldGroup>

      <FieldGroup className="border-t border-border/60 pt-6">
        <Field data-invalid={Boolean(errors?.harta) || undefined}>
          <FieldLabel>Hartă peșteră</FieldLabel>
          <FieldDescription>
            Opțional — plan/topografic scanat, imagini sau PDF (max. {PESTERI_CLUB_LIMITS.harta}).
          </FieldDescription>
          <PesteraClubHartaUploader
            key={harta.join("\0")}
            name="harta"
            defaultValue={harta}
            onError={setUploadError}
          />
          {errors?.harta ? <FieldError>{errors.harta}</FieldError> : null}
        </Field>
      </FieldGroup>

      <div className="flex flex-wrap items-center gap-2 border-t pt-6">
        <Button type="submit" disabled={pending}>
          {pending ? "Se salvează…" : submitLabel}
        </Button>
        <Button variant="ghost" nativeButton={false} render={<Link href={cancelHref} />}>
          Renunță
        </Button>
      </div>
    </form>
  );
}
