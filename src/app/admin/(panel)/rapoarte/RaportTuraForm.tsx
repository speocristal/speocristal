"use client";

import { useActionState, useEffect, useState } from "react";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import Link from "next/link";
import { AlertCircleIcon, XIcon } from "lucide-react";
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
import {
  RAPOARTE_TURA_ADMIN_PATH,
  RAPOARTE_TURA_LIMITS,
  type RaportTuraEntry,
} from "@/lib/rapoarte-tura";
import { CoverUploader } from "./CoverUploader";
import { GalerieSedintaUploader } from "./GalerieSedintaUploader";
import { GalerieUploader } from "./GalerieUploader";
import { RichTextEditor } from "./RichTextEditor";
import type { RaportTuraFormState } from "./actions";
import {
  PesteriClubMultiSelect,
  type PesteraClubOption,
} from "./PesteriClubMultiSelect";
import {
  MembruIntocmitPicker,
  ParticipantiMembriPicker,
} from "./MembriRaportPickers";
import type { MembruPickerOption } from "@/lib/member/picker";
import { YoutubeGalerieEditor } from "@/app/admin/_components/YoutubeGalerieEditor";
import { galerieVideoFromDb } from "@/lib/galerie-video";

type RaportTuraFormProps = {
  action: (
    previous: RaportTuraFormState,
    formData: FormData,
  ) => Promise<RaportTuraFormState>;
  entry?: RaportTuraEntry;
  defaultNr?: number;
  /** La raport nou — precompletează Întocmit (ex. userul logat). */
  defaultIntocmit?: string;
  submitLabel: string;
  /** După „Renunță” — implicit lista de rapoarte. */
  cancelHref?: string;
  pesteriClubOptions: PesteraClubOption[];
  defaultPesteriClubIds?: number[];
  membriOptions?: MembruPickerOption[];
};

function valuesFromEntry(entry: RaportTuraEntry) {
  return {
    nume: entry.nume,
    nr: String(entry.nr),
    intocmit: entry.intocmit,
    dataInceput: entry.data_inceput,
    dataSfarsit: entry.data_sfarsit ?? "",
    locul: entry.locul,
    participanti: entry.participanti,
    scopul: entry.scopul,
    locCazare: entry.loc_cazare ?? "",
    activitatiDerulate: entry.activitati_derulate,
    activitatiViitoare: entry.activitati_viitoare ?? "",
    echipamentUtilizat: entry.echipament_utilizat ?? "",
    echipamentViitor: entry.echipament_viitor ?? "",
    echipamentLasatInPestera: entry.echipament_lasat_in_pestera ?? "",
    fisaEchipare: entry.fisa_echipare ?? "",
    galerie: entry.galerie ?? [],
    galerieSedinta: entry.galerie_sedinta ?? [],
    videouriYoutube: galerieVideoFromDb(entry.videouri_youtube),
    driveUrl: entry.drive_url ?? "",
    pesteriClubIds: [] as number[],
  };
}

export function RaportTuraForm({
  action,
  entry,
  defaultNr,
  defaultIntocmit = "",
  submitLabel,
  cancelHref = RAPOARTE_TURA_ADMIN_PATH,
  pesteriClubOptions,
  defaultPesteriClubIds = [],
  membriOptions = [],
}: RaportTuraFormProps) {
  const { toast } = useAdminToast();
  const [state, formAction, pending] = useActionState(action, undefined);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const errors = state?.fieldErrors;

  const values =
    state?.values ??
    (entry
      ? { ...valuesFromEntry(entry), pesteriClubIds: defaultPesteriClubIds }
      : {
          nume: "",
          nr: defaultNr != null ? String(defaultNr) : "",
          intocmit: defaultIntocmit,
          dataInceput: "",
          dataSfarsit: "",
          locul: "",
          participanti: "",
          scopul: "",
          locCazare: "",
          activitatiDerulate: "",
          activitatiViitoare: "",
          echipamentUtilizat: "",
          echipamentViitor: "",
          echipamentLasatInPestera: "",
          fisaEchipare: "",
          galerie: [] as string[],
          galerieSedinta: [] as string[],
          videouriYoutube: [] as { id: string; descriere: string }[],
          driveUrl: "",
          pesteriClubIds: defaultPesteriClubIds,
        });

  const pesteriClubIds = values.pesteriClubIds;

  const syncKey = entryFormSyncKey(entry, defaultNr != null ? String(defaultNr) : undefined);
  const fieldsKey = state?.values ? JSON.stringify(state.values) : syncKey;

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut salva", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  useEffect(() => {
    if (!errors) {
      return;
    }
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
      {values.nr ? <input type="hidden" name="nr" value={values.nr} /> : null}
      <FieldGroup key={fieldsKey}>
        {errors?.nr ? (
          <p className="text-sm text-destructive" role="alert">
            {errors.nr}
          </p>
        ) : null}
        <Field data-invalid={Boolean(errors?.nume) || undefined}>
          <FieldLabel htmlFor="nume">Nume raport</FieldLabel>
          <Input
            id="nume"
            name="nume"
            type="text"
            maxLength={RAPOARTE_TURA_LIMITS.nume}
            required
            autoFocus={!entry}
            defaultValue={values.nume}
            placeholder="ex. Oradea — cățărare, aprilie 2026"
            aria-invalid={Boolean(errors?.nume)}
          />
          {errors?.nume ? (
            <FieldError>{errors.nume}</FieldError>
          ) : (
            <FieldDescription>
              Denumire scurtă — apare în listă și ca titlu al paginii.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors?.intocmit) || undefined}>
          <FieldLabel htmlFor="intocmit">Întocmit</FieldLabel>
          <MembruIntocmitPicker
            key={`intocmit-${fieldsKey}`}
            options={membriOptions}
            id="intocmit"
            name="intocmit"
            maxLength={RAPOARTE_TURA_LIMITS.intocmit}
            required
            defaultValue={values.intocmit}
            invalid={Boolean(errors?.intocmit)}
            error={errors?.intocmit}
          />
        </Field>

        <Field
          data-invalid={
            Boolean(errors?.dataInceput || errors?.dataSfarsit) || undefined
          }
        >
          <FieldLabel>Data / perioada</FieldLabel>
          <FieldDescription>
            Alege din calendar. Pentru o singură zi, lasă sfârșitul gol.
          </FieldDescription>
          <div className="flex flex-wrap items-end gap-4">
            <div className="grid gap-1.5">
              <span className="text-xs text-muted-foreground">De la</span>
              <Input
                id="dataInceput"
                name="dataInceput"
                type="date"
                required
                defaultValue={values.dataInceput}
                aria-invalid={Boolean(errors?.dataInceput)}
                className="w-fit"
              />
            </div>
            <div className="grid gap-1.5">
              <span className="text-xs text-muted-foreground">Până la (opțional)</span>
              <Input
                id="dataSfarsit"
                name="dataSfarsit"
                type="date"
                defaultValue={values.dataSfarsit}
                min={values.dataInceput || undefined}
                aria-invalid={Boolean(errors?.dataSfarsit)}
                className="w-fit"
              />
            </div>
          </div>
          {errors?.dataInceput ? <FieldError>{errors.dataInceput}</FieldError> : null}
          {errors?.dataSfarsit ? <FieldError>{errors.dataSfarsit}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.pesteriClubIds) || undefined}>
          <FieldLabel>Peșteri (registru)</FieldLabel>
          <PesteriClubMultiSelect
            key={`pesteri-club-${pesteriClubIds.join(",")}`}
            name="pesteriClubIds"
            options={pesteriClubOptions}
            defaultValue={pesteriClubIds}
          />
          {errors?.pesteriClubIds ? (
            <FieldError>{errors.pesteriClubIds}</FieldError>
          ) : (
            <FieldDescription>
              Alege una sau mai multe peșteri vizitate — din registrul intern al clubului.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors?.locul) || undefined}>
          <FieldLabel htmlFor="locul">Locul</FieldLabel>
          <Textarea
            id="locul"
            name="locul"
            rows={2}
            maxLength={RAPOARTE_TURA_LIMITS.locul}
            required
            defaultValue={values.locul}
            aria-invalid={Boolean(errors?.locul)}
          />
          {errors?.locul ? <FieldError>{errors.locul}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.participanti) || undefined}>
          <FieldLabel htmlFor="participanti">Participanți</FieldLabel>
          <ParticipantiMembriPicker
            key={`participanti-${fieldsKey}`}
            options={membriOptions}
            id="participanti"
            name="participanti"
            maxLength={RAPOARTE_TURA_LIMITS.participanti}
            required
            defaultValue={values.participanti}
            invalid={Boolean(errors?.participanti)}
            error={errors?.participanti}
          />
        </Field>

        <Field data-invalid={Boolean(errors?.scopul) || undefined}>
          <FieldLabel htmlFor="scopul">Scopul</FieldLabel>
          <Textarea
            id="scopul"
            name="scopul"
            rows={3}
            maxLength={RAPOARTE_TURA_LIMITS.scopul}
            required
            defaultValue={values.scopul}
            aria-invalid={Boolean(errors?.scopul)}
          />
          {errors?.scopul ? <FieldError>{errors.scopul}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.locCazare) || undefined}>
          <FieldLabel htmlFor="locCazare">Loc de cazare / campare / parcare</FieldLabel>
          <Textarea
            id="locCazare"
            name="locCazare"
            rows={2}
            maxLength={RAPOARTE_TURA_LIMITS.locCazare}
            defaultValue={values.locCazare}
            aria-invalid={Boolean(errors?.locCazare)}
          />
          {errors?.locCazare ? <FieldError>{errors.locCazare}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.activitatiDerulate) || undefined}>
          <FieldLabel htmlFor="activitatiDerulate">Descriere tură</FieldLabel>
          <RichTextEditor
            key={syncKey}
            id="activitatiDerulate"
            name="activitatiDerulate"
            defaultValue={values.activitatiDerulate}
            invalid={Boolean(errors?.activitatiDerulate)}
            onUploadError={setUploadError}
          />
          {errors?.activitatiDerulate ? (
            <FieldError>{errors.activitatiDerulate}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors?.activitatiViitoare) || undefined}>
          <FieldLabel htmlFor="activitatiViitoare">Activități viitoare necesare</FieldLabel>
          <Textarea
            id="activitatiViitoare"
            name="activitatiViitoare"
            rows={3}
            maxLength={RAPOARTE_TURA_LIMITS.activitatiViitoare}
            defaultValue={values.activitatiViitoare}
            aria-invalid={Boolean(errors?.activitatiViitoare)}
          />
          {errors?.activitatiViitoare ? (
            <FieldError>{errors.activitatiViitoare}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors?.echipamentUtilizat) || undefined}>
          <FieldLabel htmlFor="echipamentUtilizat">Echipament utilizat</FieldLabel>
          <Textarea
            id="echipamentUtilizat"
            name="echipamentUtilizat"
            rows={3}
            maxLength={RAPOARTE_TURA_LIMITS.echipamentUtilizat}
            defaultValue={values.echipamentUtilizat}
            aria-invalid={Boolean(errors?.echipamentUtilizat)}
          />
          {errors?.echipamentUtilizat ? (
            <FieldError>{errors.echipamentUtilizat}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors?.echipamentViitor) || undefined}>
          <FieldLabel htmlFor="echipamentViitor">
            Echipament suplimentar necesar pentru activități viitoare
          </FieldLabel>
          <Textarea
            id="echipamentViitor"
            name="echipamentViitor"
            rows={3}
            maxLength={RAPOARTE_TURA_LIMITS.echipamentViitor}
            defaultValue={values.echipamentViitor}
            aria-invalid={Boolean(errors?.echipamentViitor)}
          />
          {errors?.echipamentViitor ? (
            <FieldError>{errors.echipamentViitor}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors?.echipamentLasatInPestera) || undefined}>
          <FieldLabel htmlFor="echipamentLasatInPestera">
            Echipament lăsat în peșteră
          </FieldLabel>
          <Textarea
            id="echipamentLasatInPestera"
            name="echipamentLasatInPestera"
            rows={3}
            maxLength={RAPOARTE_TURA_LIMITS.echipamentLasatInPestera}
            defaultValue={values.echipamentLasatInPestera}
            aria-invalid={Boolean(errors?.echipamentLasatInPestera)}
          />
          {errors?.echipamentLasatInPestera ? (
            <FieldError>{errors.echipamentLasatInPestera}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors?.fisaEchipare) || undefined}>
          <FieldLabel>Fișă de echipare</FieldLabel>
          <FieldDescription>Opțional — fotografie a fișei completate.</FieldDescription>
          <CoverUploader
            name="fisaEchipare"
            defaultValue={values.fisaEchipare}
            imageLabel="Fișă de echipare"
            onError={setUploadError}
          />
          {errors?.fisaEchipare ? <FieldError>{errors.fisaEchipare}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.galerie) || undefined}>
          <FieldLabel>Galerie foto</FieldLabel>
          <FieldDescription>
            Imagini suplimentare din tură (max. {RAPOARTE_TURA_LIMITS.galerie}). Cu 2+ imagini,
            tragi pozele pentru ordinea din galeria raportului.
          </FieldDescription>
          <GalerieUploader
            name="galerie"
            defaultValue={values.galerie}
            onError={setUploadError}
          />
          {errors?.galerie ? <FieldError>{errors.galerie}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.galerieSedinta) || undefined}>
          <FieldLabel>Raport ședință</FieldLabel>
          <FieldDescription>
            Opțional — fotografii de la ședința de raport (max.{" "}
            {RAPOARTE_TURA_LIMITS.galerieSedinta}). Ordinea se schimbă prin tragere, ca la galeria
            foto.
          </FieldDescription>
          <GalerieSedintaUploader
            name="galerieSedinta"
            defaultValue={values.galerieSedinta}
            onError={setUploadError}
          />
          {errors?.galerieSedinta ? <FieldError>{errors.galerieSedinta}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.videouriYoutube) || undefined}>
          <FieldLabel>Galerie video</FieldLabel>
          <FieldDescription>
            Link-uri YouTube (max. {RAPOARTE_TURA_LIMITS.videouriYoutube}). Descriere pe card și
            ordine prin tragere.
          </FieldDescription>
          <YoutubeGalerieEditor
            key={`videouri-${fieldsKey}`}
            defaultValue={values.videouriYoutube}
            maxVideos={RAPOARTE_TURA_LIMITS.videouriYoutube}
          />
          {errors?.videouriYoutube ? (
            <FieldError>{errors.videouriYoutube}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors?.driveUrl) || undefined}>
          <FieldLabel htmlFor="driveUrl">Folder Google Drive</FieldLabel>
          <FieldDescription>
            Opțional — link către folderul cu poze. Buton „Poze Drive” lângă galeria de pe pagina
            raportului.
          </FieldDescription>
          <Input
            id="driveUrl"
            name="driveUrl"
            type="url"
            inputMode="url"
            placeholder="https://drive.google.com/drive/folders/…"
            maxLength={RAPOARTE_TURA_LIMITS.driveUrl}
            defaultValue={values.driveUrl}
            aria-invalid={Boolean(errors?.driveUrl)}
          />
          {errors?.driveUrl ? <FieldError>{errors.driveUrl}</FieldError> : null}
        </Field>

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
            {pending ? "Se salvează…" : submitLabel}
          </Button>
          <Button variant="ghost" nativeButton={false} render={<Link href={cancelHref} />}>
            Renunță
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
