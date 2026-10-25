"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  requireAdmin,
  requireAdministrator,
  requireCanDeleteClubEntries,
} from "@/lib/admin/auth";
import { isEmptyNoutateHtml, sanitizeNoutateHtml } from "@/lib/noutati-html";
import {
  RAPOARTE_TURA_ADMIN_PATH,
  normalizeRaportDriveUrl,
  RAPOARTE_TURA_LIMITS,
  raportTuraSlugForNr,
} from "@/lib/rapoarte-tura";
import { isAllowedPublicImageUrl } from "@/lib/storage-images";
import {
  filterValidActivePesteraClubIds,
  setRaportPesteriClub,
} from "@/lib/rapoarte-tura-pesteri-club-data";
import { PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import { createClient } from "@/lib/supabase/server";
import { isYoutubeVideoId } from "@/lib/youtube";
import type { TablesInsert } from "@/lib/supabase/database.types";

type FieldName =
  | "nume"
  | "nr"
  | "intocmit"
  | "dataInceput"
  | "dataSfarsit"
  | "locul"
  | "participanti"
  | "scopul"
  | "locCazare"
  | "activitatiDerulate"
  | "activitatiViitoare"
  | "echipamentUtilizat"
  | "echipamentViitor"
  | "echipamentLasatInPestera"
  | "fisaEchipare"
  | "galerie"
  | "galerieSedinta"
  | "videouriYoutube"
  | "pesteriClubIds"
  | "driveUrl";

export type RaportTuraFormValues = {
  nume: string;
  nr: string;
  intocmit: string;
  dataInceput: string;
  dataSfarsit: string;
  locul: string;
  participanti: string;
  scopul: string;
  locCazare: string;
  activitatiDerulate: string;
  activitatiViitoare: string;
  echipamentUtilizat: string;
  echipamentViitor: string;
  echipamentLasatInPestera: string;
  fisaEchipare: string;
  galerie: string[];
  galerieSedinta: string[];
  videouriYoutube: string[];
  pesteriClubIds: number[];
  driveUrl: string;
};

export type RaportTuraFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<FieldName, string>>;
      values?: RaportTuraFormValues;
    }
  | undefined;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isImageUrl(value: string) {
  return isAllowedPublicImageUrl(value);
}

function normalizeMultiline(raw: string) {
  return raw.replace(/\r\n/g, "\n").trim();
}

function parseIsoDate(value: string) {
  if (!DATE_RE.test(value)) {
    return null;
  }
  const time = new Date(`${value}T00:00:00Z`).getTime();
  return Number.isNaN(time) ? null : value;
}

function parseRaportTuraForm(formData: FormData) {
  const values: RaportTuraFormValues = {
    nume: String(formData.get("nume") ?? "").trim(),
    nr: String(formData.get("nr") ?? "").trim(),
    intocmit: String(formData.get("intocmit") ?? "").trim(),
    dataInceput: String(formData.get("dataInceput") ?? "").trim(),
    dataSfarsit: String(formData.get("dataSfarsit") ?? "").trim(),
    locul: String(formData.get("locul") ?? "").trim(),
    participanti: normalizeMultiline(String(formData.get("participanti") ?? "")),
    scopul: normalizeMultiline(String(formData.get("scopul") ?? "")),
    locCazare: String(formData.get("locCazare") ?? "").trim(),
    activitatiDerulate: sanitizeNoutateHtml(String(formData.get("activitatiDerulate") ?? "")),
    activitatiViitoare: normalizeMultiline(String(formData.get("activitatiViitoare") ?? "")),
    echipamentUtilizat: normalizeMultiline(String(formData.get("echipamentUtilizat") ?? "")),
    echipamentViitor: normalizeMultiline(String(formData.get("echipamentViitor") ?? "")),
    echipamentLasatInPestera: normalizeMultiline(
      String(formData.get("echipamentLasatInPestera") ?? ""),
    ),
    fisaEchipare: String(formData.get("fisaEchipare") ?? "").trim(),
    galerie: formData.getAll("galerie").map(String).filter(Boolean),
    galerieSedinta: formData.getAll("galerieSedinta").map(String).filter(Boolean),
    videouriYoutube: formData.getAll("videouriYoutube").map(String).filter(Boolean),
    pesteriClubIds: formData
      .getAll("pesteriClubIds")
      .map((value) => Number(value))
      .filter((id) => Number.isInteger(id) && id > 0),
    driveUrl: String(formData.get("driveUrl") ?? "").trim(),
  };
  const fieldErrors: NonNullable<RaportTuraFormState>["fieldErrors"] = {};

  if (!values.nume) {
    fieldErrors.nume = "Numele raportului este obligatoriu.";
  } else if (values.nume.length > RAPOARTE_TURA_LIMITS.nume) {
    fieldErrors.nume = `Max. ${RAPOARTE_TURA_LIMITS.nume} caractere.`;
  }

  const nr = Number(values.nr);
  if (!values.nr) {
    fieldErrors.nr = "Numărul raportului este obligatoriu.";
  } else if (!Number.isInteger(nr) || nr <= 0 || nr > RAPOARTE_TURA_LIMITS.nr) {
    fieldErrors.nr = "Numărul raportului trebuie să fie un întreg pozitiv.";
  }

  if (!values.intocmit) {
    fieldErrors.intocmit = "Câmpul Întocmit nu poate fi gol.";
  } else if (values.intocmit.length > RAPOARTE_TURA_LIMITS.intocmit) {
    fieldErrors.intocmit = `Max. ${RAPOARTE_TURA_LIMITS.intocmit} caractere.`;
  }

  const dataInceput = parseIsoDate(values.dataInceput);
  if (!values.dataInceput) {
    fieldErrors.dataInceput = "Data de început este obligatorie.";
  } else if (!dataInceput) {
    fieldErrors.dataInceput = "Data de început nu este validă.";
  }

  let dataSfarsit: string | null = null;
  if (values.dataSfarsit) {
    const parsedEnd = parseIsoDate(values.dataSfarsit);
    if (!parsedEnd) {
      fieldErrors.dataSfarsit = "Data de sfârșit nu este validă.";
    } else if (dataInceput && parsedEnd < dataInceput) {
      fieldErrors.dataSfarsit = "Data de sfârșit nu poate fi înainte de început.";
    } else {
      dataSfarsit = parsedEnd === dataInceput ? null : parsedEnd;
    }
  }

  if (!values.locul) {
    fieldErrors.locul = "Locul nu poate fi gol.";
  } else if (values.locul.length > RAPOARTE_TURA_LIMITS.locul) {
    fieldErrors.locul = `Max. ${RAPOARTE_TURA_LIMITS.locul} caractere.`;
  }

  if (!values.participanti) {
    fieldErrors.participanti = "Participanții nu pot fi gol.";
  } else if (values.participanti.length > RAPOARTE_TURA_LIMITS.participanti) {
    fieldErrors.participanti = `Max. ${RAPOARTE_TURA_LIMITS.participanti} caractere.`;
  }

  if (!values.scopul) {
    fieldErrors.scopul = "Scopul nu poate fi gol.";
  } else if (values.scopul.length > RAPOARTE_TURA_LIMITS.scopul) {
    fieldErrors.scopul = `Max. ${RAPOARTE_TURA_LIMITS.scopul} caractere.`;
  }

  if (values.locCazare.length > RAPOARTE_TURA_LIMITS.locCazare) {
    fieldErrors.locCazare = `Max. ${RAPOARTE_TURA_LIMITS.locCazare} caractere.`;
  }

  if (isEmptyNoutateHtml(values.activitatiDerulate)) {
    fieldErrors.activitatiDerulate = "Descrierea turei nu poate fi goală.";
  }

  if (values.activitatiViitoare.length > RAPOARTE_TURA_LIMITS.activitatiViitoare) {
    fieldErrors.activitatiViitoare = `Max. ${RAPOARTE_TURA_LIMITS.activitatiViitoare} caractere.`;
  }

  if (values.echipamentUtilizat.length > RAPOARTE_TURA_LIMITS.echipamentUtilizat) {
    fieldErrors.echipamentUtilizat = `Max. ${RAPOARTE_TURA_LIMITS.echipamentUtilizat} caractere.`;
  }

  if (values.echipamentViitor.length > RAPOARTE_TURA_LIMITS.echipamentViitor) {
    fieldErrors.echipamentViitor = `Max. ${RAPOARTE_TURA_LIMITS.echipamentViitor} caractere.`;
  }

  if (
    values.echipamentLasatInPestera.length > RAPOARTE_TURA_LIMITS.echipamentLasatInPestera
  ) {
    fieldErrors.echipamentLasatInPestera = `Max. ${RAPOARTE_TURA_LIMITS.echipamentLasatInPestera} caractere.`;
  }

  if (values.fisaEchipare && !isImageUrl(values.fisaEchipare)) {
    fieldErrors.fisaEchipare = "Fișa de echipare nu este o adresă permisă.";
  }

  const galerie = [...new Set(values.galerie)];
  if (galerie.length > RAPOARTE_TURA_LIMITS.galerie) {
    fieldErrors.galerie = `Galeria poate avea cel mult ${RAPOARTE_TURA_LIMITS.galerie} imagini.`;
  } else if (!galerie.every(isImageUrl)) {
    fieldErrors.galerie = "Galeria conține o adresă de imagine nepermisă.";
  }

  const galerieSedinta = [...new Set(values.galerieSedinta)];
  if (galerieSedinta.length > RAPOARTE_TURA_LIMITS.galerieSedinta) {
    fieldErrors.galerieSedinta = `Raportul de ședință poate avea cel mult ${RAPOARTE_TURA_LIMITS.galerieSedinta} imagini.`;
  } else if (!galerieSedinta.every(isImageUrl)) {
    fieldErrors.galerieSedinta = "Raportul de ședință conține o adresă de imagine nepermisă.";
  }

  const videouriYoutube = [...new Set(values.videouriYoutube)];
  if (videouriYoutube.length > RAPOARTE_TURA_LIMITS.videouriYoutube) {
    fieldErrors.videouriYoutube = `Poți adăuga cel mult ${RAPOARTE_TURA_LIMITS.videouriYoutube} video-uri.`;
  } else if (!videouriYoutube.every(isYoutubeVideoId)) {
    fieldErrors.videouriYoutube = "Lista conține un link YouTube invalid.";
  }

  const uniquePesteriClubIds = [...new Set(values.pesteriClubIds)];
  if (uniquePesteriClubIds.length > RAPOARTE_TURA_LIMITS.pesteriClub) {
    fieldErrors.pesteriClubIds = `Poți selecta cel mult ${RAPOARTE_TURA_LIMITS.pesteriClub} peșteri.`;
  }

  let driveUrl: string | null = null;
  if (values.driveUrl) {
    driveUrl = normalizeRaportDriveUrl(values.driveUrl);
    if (!driveUrl) {
      fieldErrors.driveUrl =
        "Link Drive invalid. Folosește un URL https://drive.google.com/… sau docs.google.com.";
    }
  }

  const slug = Number.isInteger(nr) && nr > 0 ? raportTuraSlugForNr(nr) : "";

  const data: TablesInsert<"rapoarte_tura"> | null =
    Number.isInteger(nr) && nr > 0 && dataInceput
      ? {
          nr,
          nume: values.nume,
          slug,
          intocmit: values.intocmit,
          data_inceput: dataInceput,
          data_sfarsit: dataSfarsit,
          locul: values.locul,
          participanti: values.participanti,
          scopul: values.scopul,
          loc_cazare: values.locCazare || null,
          activitati_derulate: values.activitatiDerulate,
          activitati_viitoare: values.activitatiViitoare || null,
          echipament_utilizat: values.echipamentUtilizat || null,
          echipament_viitor: values.echipamentViitor || null,
          echipament_lasat_in_pestera: values.echipamentLasatInPestera || null,
          fisa_echipare: values.fisaEchipare || null,
          imagine_coperta: null,
          galerie,
          galerie_sedinta: galerieSedinta,
          videouri_youtube: videouriYoutube,
          drive_url: driveUrl,
        }
      : null;

  return {
    values: { ...values, pesteriClubIds: uniquePesteriClubIds },
    fieldErrors,
    hasErrors: Object.keys(fieldErrors).length > 0,
    data,
    nr: Number.isInteger(nr) && nr > 0 ? nr : null,
    pesteriClubIds: uniquePesteriClubIds,
  };
}

async function resolvePesteraClubIds(ids: number[]) {
  const valid = await filterValidActivePesteraClubIds(ids);
  if (valid.length !== ids.length) {
    return { error: "Una sau mai multe peșteri selectate nu mai sunt în registru." as const };
  }
  return { ids: valid };
}

async function nrAlreadyUsed(
  supabase: Awaited<ReturnType<typeof createClient>>,
  nr: number,
  excludeId?: number,
) {
  let query = supabase.from("rapoarte_tura").select("id").eq("nr", nr);
  if (excludeId != null) {
    query = query.neq("id", excludeId);
  }
  const { data, error } = await query.maybeSingle();
  if (error) {
    return `Nu s-a putut verifica numărul raportului: ${error.message}`;
  }
  return data ? "Există deja un raport cu acest număr." : null;
}

function revalidateRapoarteTura() {
  revalidatePath(RAPOARTE_TURA_ADMIN_PATH, "layout");
  revalidatePath(PESTERI_CLUB_ADMIN_PATH, "layout");
  revalidatePath("/admin");
}

function saveErrorMessage(error: { code?: string; message: string }, nr: number) {
  if (error.code === "23505") {
    return `Există deja un raport cu numărul ${nr}.`;
  }
  return `Nu s-a putut salva: ${error.message}`;
}

export async function createRaportTuraEntry(
  _previous: RaportTuraFormState,
  formData: FormData,
): Promise<RaportTuraFormState> {
  await requireAdmin();

  const parsed = parseRaportTuraForm(formData);
  if (parsed.hasErrors || !parsed.data || parsed.nr == null) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const nrError = await nrAlreadyUsed(supabase, parsed.nr);
  if (nrError) {
    return {
      values: parsed.values,
      fieldErrors: { nr: nrError },
    };
  }

  const pesteriResolved = await resolvePesteraClubIds(parsed.pesteriClubIds);
  if ("error" in pesteriResolved) {
    return {
      values: parsed.values,
      fieldErrors: { pesteriClubIds: pesteriResolved.error },
    };
  }

  const { data: inserted, error } = await supabase
    .from("rapoarte_tura")
    .insert(parsed.data)
    .select("id")
    .single();

  if (error) {
    return {
      values: parsed.values,
      error: saveErrorMessage(error, parsed.nr),
    };
  }

  try {
    await setRaportPesteriClub(inserted.id, pesteriResolved.ids);
  } catch (linkError) {
    await supabase.from("rapoarte_tura").delete().eq("id", inserted.id);
    return {
      values: parsed.values,
      error: linkError instanceof Error ? linkError.message : "Nu s-au putut salva peșterile.",
    };
  }

  revalidateRapoarteTura();
  redirect(`${RAPOARTE_TURA_ADMIN_PATH}?adminToast=raport-tura-created`);
}

export async function updateRaportTuraEntry(
  id: number,
  _previous: RaportTuraFormState,
  formData: FormData,
): Promise<RaportTuraFormState> {
  await requireAdmin();

  const parsed = parseRaportTuraForm(formData);
  if (parsed.hasErrors || !parsed.data || parsed.nr == null) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const nrError = await nrAlreadyUsed(supabase, parsed.nr, id);
  if (nrError) {
    return {
      values: parsed.values,
      fieldErrors: { nr: nrError },
    };
  }

  const { error, data } = await supabase
    .from("rapoarte_tura")
    .update(parsed.data)
    .eq("id", id)
    .select("id");

  if (error) {
    return {
      values: parsed.values,
      error: saveErrorMessage(error, parsed.nr),
    };
  }

  if (!data || data.length === 0) {
    return {
      values: parsed.values,
      error: "Raportul nu a fost găsit sau nu ai drepturi să îl modifici.",
    };
  }

  const pesteriResolved = await resolvePesteraClubIds(parsed.pesteriClubIds);
  if ("error" in pesteriResolved) {
    return {
      values: parsed.values,
      fieldErrors: { pesteriClubIds: pesteriResolved.error },
    };
  }

  try {
    await setRaportPesteriClub(id, pesteriResolved.ids);
  } catch (linkError) {
    return {
      values: parsed.values,
      error: linkError instanceof Error ? linkError.message : "Nu s-au putut salva peșterile.",
    };
  }

  revalidateRapoarteTura();
  redirect(`${RAPOARTE_TURA_ADMIN_PATH}/${id}?adminToast=raport-tura-saved`);
}

export async function deleteRaportTuraEntry(formData: FormData) {
  await requireCanDeleteClubEntries();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("rapoarte_tura")
    .update({ sters_la: new Date().toISOString() })
    .eq("id", id)
    .is("sters_la", null)
    .select("id");

  if (error) {
    throw new Error(`Nu s-a putut șterge: ${error.message}`);
  }

  if (!data || data.length === 0) {
    throw new Error("Raportul nu a fost găsit sau este deja în istoricul șterse.");
  }

  revalidateRapoarteTura();
  revalidatePath(`${RAPOARTE_TURA_ADMIN_PATH}/sterse`, "page");
  redirect(`${RAPOARTE_TURA_ADMIN_PATH}?adminToast=raport-tura-deleted`);
}

export async function restoreRaportTuraEntry(formData: FormData) {
  await requireAdministrator();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("rapoarte_tura")
    .select("nr")
    .eq("id", id)
    .not("sters_la", "is", null)
    .maybeSingle();

  if (!existing) {
    throw new Error("Raportul nu este în istoricul șterse.");
  }

  const { data: nrConflict } = await supabase
    .from("rapoarte_tura")
    .select("id")
    .eq("nr", existing.nr)
    .is("sters_la", null)
    .neq("id", id)
    .maybeSingle();

  if (nrConflict) {
    throw new Error(
      `Există deja un raport activ cu numărul ${existing.nr}. Schimbă numărul înainte de restaurare.`,
    );
  }

  const { error, data } = await supabase
    .from("rapoarte_tura")
    .update({ sters_la: null })
    .eq("id", id)
    .select("id");

  if (error) {
    throw new Error(`Nu s-a putut restaura: ${error.message}`);
  }

  if (!data || data.length === 0) {
    throw new Error("Raportul nu a fost găsit.");
  }

  revalidateRapoarteTura();
  revalidatePath(`${RAPOARTE_TURA_ADMIN_PATH}/sterse`, "page");
  redirect(`${RAPOARTE_TURA_ADMIN_PATH}?adminToast=raport-tura-restored`);
}

export async function purgeRaportTuraEntry(formData: FormData) {
  await requireAdministrator();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("rapoarte_tura")
    .delete()
    .eq("id", id)
    .not("sters_la", "is", null)
    .select("id");

  if (error) {
    throw new Error(`Nu s-a putut șterge definitiv: ${error.message}`);
  }

  if (!data || data.length === 0) {
    throw new Error("Raportul nu este în istoric sau a fost deja eliminat.");
  }

  revalidateRapoarteTura();
  revalidatePath(`${RAPOARTE_TURA_ADMIN_PATH}/sterse`, "page");
  redirect(`${RAPOARTE_TURA_ADMIN_PATH}/sterse?adminToast=raport-tura-purged`);
}
