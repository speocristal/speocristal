"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  requireAdmin,
  requireAdministrator,
  requireCanDeleteClubEntries,
} from "@/lib/admin/auth";
import { slugifyTitlu } from "@/lib/noutati";
import {
  pesteraClubSlugForNume,
  PESTERI_CLUB_ADMIN_PATH,
  PESTERI_CLUB_LIMITS,
} from "@/lib/pesteri-club";
import { isAllowedPublicMediaFileUrl } from "@/lib/media-storage";
import {
  normalizePesteraClubGoogleMapsUrl,
  parseLatLngFromGoogleMapsUrl,
  PESTERI_CLUB_MAPS_LINK_MAX,
} from "@/lib/pesteri-club-maps";
import { createClient } from "@/lib/supabase/server";
import type { TablesInsert } from "@/lib/supabase/database.types";

export type PesteraClubFormValues = {
  nume: string;
  fisaEchipare: string[];
  harta: string[];
  latitudine: string;
  longitudine: string;
  googleMapsUrl: string;
};

export type PesteraClubFormState =
  | {
      error?: string;
      fieldErrors?: Partial<
        Record<
          "nume" | "fisaEchipare" | "harta" | "latitudine" | "longitudine" | "googleMapsUrl",
          string
        >
      >;
      values?: PesteraClubFormValues;
    }
  | undefined;

function parseCoord(raw: string): number | null {
  const trimmed = raw.trim().replace(",", ".");
  if (!trimmed) {
    return null;
  }
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : NaN;
}

function parseMediaUrlList(formData: FormData, field: string) {
  const urls: string[] = [];
  for (const raw of formData.getAll(field)) {
    const trimmed = String(raw).trim();
    if (trimmed && !urls.includes(trimmed)) {
      urls.push(trimmed);
    }
  }
  return urls;
}

function parseForm(formData: FormData, opts?: { includeExtras?: boolean }) {
  const includeExtras = opts?.includeExtras ?? false;
  const fisaEchipare = includeExtras ? parseMediaUrlList(formData, "fisaEchipare") : [];
  const harta = includeExtras ? parseMediaUrlList(formData, "harta") : [];

  const values: PesteraClubFormValues = {
    nume: String(formData.get("nume") ?? "").trim(),
    fisaEchipare,
    harta,
    latitudine: includeExtras ? String(formData.get("latitudine") ?? "").trim() : "",
    longitudine: includeExtras ? String(formData.get("longitudine") ?? "").trim() : "",
    googleMapsUrl: includeExtras ? String(formData.get("googleMapsUrl") ?? "").trim() : "",
  };
  const fieldErrors: NonNullable<PesteraClubFormState>["fieldErrors"] = {};

  if (!values.nume) {
    fieldErrors.nume = "Numele este obligatoriu.";
  } else if (values.nume.length > PESTERI_CLUB_LIMITS.nume) {
    fieldErrors.nume = `Max. ${PESTERI_CLUB_LIMITS.nume} caractere.`;
  }

  const slug = pesteraClubSlugForNume(values.nume);
  if (values.nume && !slugifyTitlu(values.nume)) {
    fieldErrors.nume = "Numele trebuie să conțină litere sau cifre.";
  }

  let lat: number | null = null;
  let lng: number | null = null;
  let googleMapsUrl: string | null = null;

  if (includeExtras) {
    const latParsed = parseCoord(values.latitudine);
    const lngParsed = parseCoord(values.longitudine);

    if (Number.isNaN(latParsed)) {
      fieldErrors.latitudine = "Latitudine invalidă.";
    } else {
      lat = latParsed;
    }
    if (Number.isNaN(lngParsed)) {
      fieldErrors.longitudine = "Longitudine invalidă.";
    } else {
      lng = lngParsed;
    }

    if (lat != null && (lat < -90 || lat > 90)) {
      fieldErrors.latitudine = "Latitudinea trebuie să fie între -90 și 90.";
    }
    if (lng != null && (lng < -180 || lng > 180)) {
      fieldErrors.longitudine = "Longitudinea trebuie să fie între -180 și 180.";
    }
    if ((lat == null) !== (lng == null)) {
      const bothMsg = "Completează ambele coordonate sau lasă-le goale.";
      if (lat == null) {
        fieldErrors.latitudine = bothMsg;
      }
      if (lng == null) {
        fieldErrors.longitudine = bothMsg;
      }
    }

    if (values.googleMapsUrl) {
      if (values.googleMapsUrl.length > PESTERI_CLUB_MAPS_LINK_MAX) {
        fieldErrors.googleMapsUrl = `Max. ${PESTERI_CLUB_MAPS_LINK_MAX} caractere.`;
      } else {
        googleMapsUrl = normalizePesteraClubGoogleMapsUrl(values.googleMapsUrl);
        if (!googleMapsUrl) {
          fieldErrors.googleMapsUrl = "Link Google Maps invalid (https, domeniu Google).";
        }
      }
    }

    if (lat == null && lng == null && googleMapsUrl) {
      const parsed = parseLatLngFromGoogleMapsUrl(googleMapsUrl);
      if (parsed) {
        lat = parsed.lat;
        lng = parsed.lng;
      }
    }

    if (values.fisaEchipare.length > PESTERI_CLUB_LIMITS.fisaEchipare) {
      fieldErrors.fisaEchipare = `Max. ${PESTERI_CLUB_LIMITS.fisaEchipare} fișiere.`;
    } else if (!values.fisaEchipare.every(isAllowedPublicMediaFileUrl)) {
      fieldErrors.fisaEchipare = "Una sau mai multe fișe nu sunt adrese permise.";
    }

    if (values.harta.length > PESTERI_CLUB_LIMITS.harta) {
      fieldErrors.harta = `Max. ${PESTERI_CLUB_LIMITS.harta} fișiere.`;
    } else if (!values.harta.every(isAllowedPublicMediaFileUrl)) {
      fieldErrors.harta = "Una sau mai multe hărți nu sunt adrese permise.";
    }
  }

  const data: TablesInsert<"pesteri_club"> | null = values.nume
    ? {
        nume: values.nume,
        slug,
        ...(includeExtras
          ? {
              fisa_echipare: values.fisaEchipare.length > 0 ? values.fisaEchipare : null,
              harta: values.harta.length > 0 ? values.harta : null,
              latitudine: lat,
              longitudine: lng,
              google_maps_url: googleMapsUrl,
            }
          : {}),
      }
    : null;

  return {
    values,
    fieldErrors,
    hasErrors: Object.keys(fieldErrors).length > 0,
    data,
  };
}

function revalidateAll() {
  revalidatePath(PESTERI_CLUB_ADMIN_PATH, "layout");
  revalidatePath(`${PESTERI_CLUB_ADMIN_PATH}/sterse`, "page");
  revalidatePath("/admin/rapoarte", "layout");
  revalidatePath("/admin");
}

export type PesteraClubQuickResult =
  | { ok: true; pestera: { id: number; nume: string; slug: string } }
  | { ok: false; error: string; fieldError?: string };

/** Creează peșteră în registru fără redirect (ex. din formular raport). */
export async function createPesteraClubQuick(numeRaw: string): Promise<PesteraClubQuickResult> {
  await requireAdmin();

  const formData = new FormData();
  formData.set("nume", numeRaw);
  const parsed = parseForm(formData);

  if (parsed.hasErrors || !parsed.data) {
    const msg = parsed.fieldErrors?.nume ?? "Numele peșterii nu este valid.";
    return { ok: false, error: msg, fieldError: parsed.fieldErrors?.nume };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pesteri_club")
    .insert(parsed.data)
    .select("id, nume, slug")
    .single();

  if (error) {
    return { ok: false, error: saveError(error) };
  }

  revalidateAll();
  return { ok: true, pestera: data };
}

function saveError(error: { code?: string; message: string }) {
  if (error.code === "23505") {
    return "Există deja o intrare cu un nume similar (slug duplicat).";
  }
  return `Nu s-a putut salva: ${error.message}`;
}

export async function createPesteraClubEntry(
  _previous: PesteraClubFormState,
  formData: FormData,
): Promise<PesteraClubFormState> {
  await requireAdmin();
  const parsed = parseForm(formData);
  if (parsed.hasErrors || !parsed.data) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("pesteri_club").insert(parsed.data);

  if (error) {
    return { values: parsed.values, error: saveError(error) };
  }

  revalidateAll();
  redirect(`${PESTERI_CLUB_ADMIN_PATH}?adminToast=pestera-club-created`);
}

export async function updatePesteraClubEntry(
  id: number,
  _previous: PesteraClubFormState,
  formData: FormData,
): Promise<PesteraClubFormState> {
  await requireAdmin();
  const parsed = parseForm(formData, { includeExtras: true });
  if (parsed.hasErrors || !parsed.data) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("pesteri_club")
    .update({
      nume: parsed.data.nume,
      slug: parsed.data.slug,
      fisa_echipare: parsed.data.fisa_echipare ?? null,
      harta: parsed.data.harta ?? null,
      latitudine: parsed.data.latitudine ?? null,
      longitudine: parsed.data.longitudine ?? null,
      google_maps_url: parsed.data.google_maps_url ?? null,
    })
    .eq("id", id)
    .is("sters_la", null)
    .select("id");

  if (error) {
    return { values: parsed.values, error: saveError(error) };
  }

  if (!data?.length) {
    return { values: parsed.values, error: "Intrarea nu a fost găsită." };
  }

  revalidateAll();
  redirect(`${PESTERI_CLUB_ADMIN_PATH}/${id}?adminToast=pestera-club-saved`);
}

export async function deletePesteraClubEntry(formData: FormData) {
  await requireCanDeleteClubEntries();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("pesteri_club")
    .update({ sters_la: new Date().toISOString() })
    .eq("id", id)
    .is("sters_la", null)
    .select("id");

  if (error) {
    throw new Error(`Nu s-a putut șterge: ${error.message}`);
  }

  if (!data?.length) {
    throw new Error("Intrarea nu a fost găsită sau este deja în istoric.");
  }

  revalidateAll();
  redirect(`${PESTERI_CLUB_ADMIN_PATH}?adminToast=pestera-club-deleted`);
}

export async function restorePesteraClubEntry(formData: FormData) {
  await requireAdministrator();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("pesteri_club")
    .select("slug")
    .eq("id", id)
    .not("sters_la", "is", null)
    .maybeSingle();

  if (!existing) {
    throw new Error("Intrarea nu este în istoricul șterse.");
  }

  const { data: conflict } = await supabase
    .from("pesteri_club")
    .select("id")
    .eq("slug", existing.slug)
    .is("sters_la", null)
    .neq("id", id)
    .maybeSingle();

  if (conflict) {
    throw new Error("Există deja o intrare activă cu același slug. Redenumește-o înainte de restaurare.");
  }

  const { error, data } = await supabase
    .from("pesteri_club")
    .update({ sters_la: null })
    .eq("id", id)
    .select("id");

  if (error) {
    throw new Error(`Nu s-a putut restaura: ${error.message}`);
  }

  if (!data?.length) {
    throw new Error("Intrarea nu a fost găsită.");
  }

  revalidateAll();
  redirect(`${PESTERI_CLUB_ADMIN_PATH}?adminToast=pestera-club-restored`);
}

export async function purgePesteraClubEntry(formData: FormData) {
  await requireAdministrator();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("pesteri_club")
    .delete()
    .eq("id", id)
    .not("sters_la", "is", null)
    .select("id");

  if (error) {
    throw new Error(`Nu s-a putut șterge definitiv: ${error.message}`);
  }

  if (!data?.length) {
    throw new Error("Intrarea nu este în istoric sau a fost deja eliminată.");
  }

  revalidateAll();
  redirect(`${PESTERI_CLUB_ADMIN_PATH}/sterse?adminToast=pestera-club-purged`);
}
