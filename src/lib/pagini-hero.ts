import { photos } from "@/app/_homeComponents/photos";
import { NOUTATI_BUCKET } from "@/lib/noutati";
import type { Tables } from "@/lib/supabase/database.types";

export type PaginaHeroSlug = "acasa" | "noutati" | "pesteri" | "istorie" | "contact";

export type PaginaHeroRow = Tables<"pagini_hero">;

export const PAGINI_HERO_SLUGS: PaginaHeroSlug[] = [
  "acasa",
  "noutati",
  "pesteri",
  "istorie",
  "contact",
];

/** Pagini cu header editabil din tab-urile admin. */
export type PaginaHeroSectionSlug = "acasa" | "noutati" | "pesteri" | "istorie" | "contact";

export const PAGINI_HERO_SECTION_SLUGS: PaginaHeroSectionSlug[] = [
  "acasa",
  "noutati",
  "pesteri",
  "istorie",
  "contact",
];

export const ACASA_ADMIN_FAQ_PATH = "/admin/acasa/faq";
export const ACASA_ADMIN_SPONSORI_PATH = "/admin/acasa/sponsori";

export const PAGINA_HERO_SECTION_LIST_PATHS: Record<PaginaHeroSectionSlug, string> = {
  acasa: ACASA_ADMIN_FAQ_PATH,
  noutati: "/admin/noutati",
  pesteri: "/admin/pesteri",
  istorie: "/admin/istorie",
  contact: "/admin/contact",
};

export const PAGINA_HERO_SECTION_HEADER_PATHS: Record<PaginaHeroSectionSlug, string> = {
  acasa: "/admin/acasa/header",
  noutati: "/admin/noutati/header",
  pesteri: "/admin/pesteri/header",
  istorie: "/admin/istorie/header",
  contact: "/admin/contact/header",
};

export function isPaginaHeroSectionSlug(value: string): value is PaginaHeroSectionSlug {
  return (PAGINI_HERO_SECTION_SLUGS as readonly string[]).includes(value);
}

export const PAGINA_HERO_LABELS: Record<PaginaHeroSlug, string> = {
  acasa: "Acasă",
  noutati: "Noutăți",
  pesteri: "Peșteri",
  istorie: "Despre noi",
  contact: "Contact",
};

export const PAGINA_HERO_PUBLIC_PATHS: Record<PaginaHeroSlug, string> = {
  acasa: "/",
  noutati: "/noutati",
  pesteri: "/pesteri",
  istorie: "/istorie",
  contact: "/contact",
};

export const PAGINI_HERO_BUCKET = NOUTATI_BUCKET;

export const PAGINI_HERO_LIMITS = {
  eticheta: 120,
  titlu: 120,
  titluLinie2: 80,
  titluSufix: 20,
  descriere: 500,
  ctaText: 80,
  ctaHref: 500,
  footerStanga: 120,
  imagineAlt: 200,
  cardEticheta: 80,
  cardText: 200,
  metaTitle: 120,
  metaDescription: 300,
} as const;

type PaginaHeroDefaults = Omit<PaginaHeroRow, "updated_at" | "imagine_url"> & {
  imagineDefault: string;
};

const DEFAULTS: Record<PaginaHeroSlug, PaginaHeroDefaults> = {
  acasa: {
    slug: "acasa",
    eticheta: "Club Speologic Cristal · Oradea",
    titlu: "Clubul de Speologie",
    titlu_linie2: "Cristal Oradea",
    titlu_sufix: ".",
    descriere:
      "Explorăm peșteri, învățăm unii de la alții și descoperim ce se ascunde sub munte.",
    cta_text: "Descoperă clubul",
    cta_href: "#despre",
    cta2_text: "Vino cu noi",
    cta2_href: "/contact",
    footer_stanga: "",
    imagine_alt: "Speolog în lumina caldă de la intrarea unei peșteri",
    card_eticheta: "În peșteră",
    card_text: "Curiozitatea ne duce mai departe.",
    meta_title: "Club Speologic Cristal",
    meta_description:
      "Clubul Speologic Cristal din Oradea. Explorăm peșteri, învățăm împreună și descoperim lumea subterană.",
    imagineDefault: photos.caverFlare,
  },
  noutati: {
    slug: "noutati",
    eticheta: "Jurnalul clubului · Oradea",
    titlu: "Noutăți",
    titlu_linie2: null,
    titlu_sufix: ".",
    descriere:
      "Ieșiri, descoperiri și oameni. Însemnări din viața Clubului Speologic Cristal.",
    cta_text: "Explorează articolele",
    cta_href: "#articole",
    cta2_text: null,
    cta2_href: null,
    footer_stanga: "Din teren, pentru cei curioși",
    imagine_alt: "Priveliște către pădure din gura unei peșteri",
    card_eticheta: null,
    card_text: null,
    meta_title: "Noutăți",
    meta_description:
      "Noutăți, explorări și viața Clubului Speologic Cristal Oradea.",
    imagineDefault: photos.heroCaveMouth,
  },
  pesteri: {
    slug: "pesteri",
    eticheta: "Sub munte · din arhiva Cristal",
    titlu: "Peșteri",
    titlu_linie2: null,
    titlu_sufix: ".",
    descriere:
      "Locuri pe care le-am explorat sau documentat, din Apuseni și nu numai.",
    cta_text: "Descoperă peșterile",
    cta_href: "#catalog",
    cta2_text: null,
    cta2_href: null,
    footer_stanga: "Explorare și documentare",
    imagine_alt: "Lumină naturală în interiorul unei peșteri",
    card_eticheta: null,
    card_text: null,
    meta_title: "Peșteri",
    meta_description:
      "Peșteri explorate și documentate de Clubul Speologic Cristal Oradea.",
    imagineDefault: photos.hero,
  },
  istorie: {
    slug: "istorie",
    eticheta: "Club Speologic Cristal · Oradea",
    titlu: "Urmele noastre",
    titlu_linie2: null,
    titlu_sufix: ".",
    descriere:
      "O cronologie a oamenilor, întâlnirilor și descoperirilor care au construit clubul.",
    cta_text: "Parcurge cronologia",
    cta_href: "#despre",
    cta2_text: null,
    cta2_href: null,
    footer_stanga: "Din arhiva clubului",
    imagine_alt: "Siluetă de explorator într-o peșteră",
    card_eticheta: null,
    card_text: null,
    meta_title: "Despre noi",
    meta_description:
      "Povestea Clubului Speologic Cristal Oradea — context, oameni și cronologie.",
    imagineDefault: photos.caverSilhouette,
  },
  contact: {
    slug: "contact",
    eticheta: "Club Speologic Cristal · Oradea",
    titlu: "Hai să vorbim",
    titlu_linie2: null,
    titlu_sufix: ".",
    descriere:
      "Curios despre speologie, club sau o viitoare ieșire? Scrie-ne și începem de aici.",
    cta_text: "Trimite un e-mail",
    cta_href: "mailto:contact@speocristal.ro",
    cta2_text: null,
    cta2_href: null,
    footer_stanga: "Oradea · România",
    imagine_alt: "Intrarea într-o peșteră, luminată de soare",
    card_eticheta: null,
    card_text: null,
    meta_title: "Contact",
    meta_description: "Scrie Clubului Speologic Cristal din Oradea.",
    imagineDefault: photos.heroCaveMouth,
  },
};

/** Conținut hero gata de afișare (DB + fallback-uri locale). */
export type PaginaHeroContent = PaginaHeroRow & {
  imagineSrc: string;
};

export function isPaginaHeroSlug(value: string): value is PaginaHeroSlug {
  return (PAGINI_HERO_SLUGS as readonly string[]).includes(value);
}

export function mergePaginaHero(
  slug: PaginaHeroSlug,
  row: PaginaHeroRow | null,
): PaginaHeroContent {
  const defaults = DEFAULTS[slug];
  if (!row) {
    return {
      ...defaults,
      imagine_url: null,
      updated_at: new Date(0).toISOString(),
      imagineSrc: defaults.imagineDefault,
    };
  }

  const titlu = row.titlu?.trim() || defaults.titlu;
  const titlu_linie2 = row.titlu_linie2?.trim()
    ? row.titlu_linie2
    : defaults.titlu_linie2;

  return {
    ...defaults,
    ...row,
    slug,
    titlu,
    titlu_linie2,
    imagineSrc: row.imagine_url?.trim() || defaults.imagineDefault,
  };
}

const CTA_HREF_RE = /^(#|\/|mailto:|https:\/\/)/i;

export function isValidPaginaHeroCtaHref(value: string) {
  return CTA_HREF_RE.test(value.trim());
}
