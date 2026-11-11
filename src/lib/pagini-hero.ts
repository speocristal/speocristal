import type { StaticImageData } from "next/image";

import { photos } from "@/app/_homeComponents/photos";
import { CLUB_NAME } from "@/lib/club";
import type { Tables } from "@/lib/supabase/database.types";

export type PaginaHeroImagineSrc = string | StaticImageData;

export type PaginaHeroSlug =
  | "acasa"
  | "noutati"
  | "pesteri"
  | "istorie"
  | "contact"
  | "evenimente";

export type PaginaHeroRow = Tables<"pagini_hero">;

export const PAGINI_HERO_SLUGS: PaginaHeroSlug[] = [
  "acasa",
  "noutati",
  "pesteri",
  "istorie",
  "contact",
  "evenimente",
];

/** Pagini cu header editabil din tab-urile admin. */
export type PaginaHeroSectionSlug =
  | "acasa"
  | "noutati"
  | "pesteri"
  | "istorie"
  | "contact"
  | "evenimente";

export const PAGINI_HERO_SECTION_SLUGS: PaginaHeroSectionSlug[] = [
  "acasa",
  "noutati",
  "pesteri",
  "istorie",
  "contact",
  "evenimente",
];

export const ACASA_ADMIN_FAQ_PATH = "/admin/acasa/faq";
export const ACASA_ADMIN_SPONSORI_PATH = "/admin/acasa/sponsori";

export const PAGINA_HERO_SECTION_LIST_PATHS: Record<PaginaHeroSectionSlug, string> = {
  acasa: ACASA_ADMIN_FAQ_PATH,
  noutati: "/admin/noutati",
  pesteri: "/admin/pesteri",
  istorie: "/admin/istorie",
  contact: "/admin/contact",
  evenimente: "/admin/evenimente",
};

export const PAGINA_HERO_SECTION_HEADER_PATHS: Record<PaginaHeroSectionSlug, string> = {
  acasa: "/admin/acasa/header",
  noutati: "/admin/noutati/header",
  pesteri: "/admin/pesteri/header",
  istorie: "/admin/istorie/header",
  contact: "/admin/contact/header",
  evenimente: "/admin/evenimente/header",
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
  evenimente: "Evenimente",
};

export const PAGINA_HERO_PUBLIC_PATHS: Record<PaginaHeroSlug, string> = {
  acasa: "/",
  noutati: "/noutati",
  pesteri: "/pesteri",
  istorie: "/istorie",
  contact: "/contact",
  evenimente: "/evenimente",
};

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

type PaginaHeroDefaults = Omit<PaginaHeroRow, "updated_at" | "imagine_url" | "publica"> & {
  imagineDefault: PaginaHeroImagineSrc;
  publica: boolean;
};

const DEFAULTS: Record<PaginaHeroSlug, PaginaHeroDefaults> = {
  acasa: {
    slug: "acasa",
    publica: true,
    eticheta: CLUB_NAME,
    titlu: "Clubul de Speologie",
    titlu_linie2: "Cristal Oradea",
    titlu_sufix: ".",
    descriere:
      "Cercetăm zone carstice, descoperim, explorăm și protejăm peșteri, legăm prietenii care continuă și la suprafață. Hai cu noi în lumea subterană!",
    cta_text: "Descoperă clubul",
    cta_href: "#despre",
    cta2_text: "Vino cu noi",
    cta2_href: "/contact",
    footer_stanga: "",
    imagine_alt: "Speolog în lumina caldă de la intrarea unei peșteri",
    card_eticheta: "În peșteră",
    card_text: "Curiozitatea ne duce mai departe.",
    meta_title: CLUB_NAME,
    meta_description:
      `${CLUB_NAME}. Explorăm peșteri, învățăm împreună și descoperim lumea subterană.`,
    imagineDefault: photos.caverFlare,
  },
  noutati: {
    slug: "noutati",
    publica: true,
    eticheta: "Jurnalul clubului · Oradea",
    titlu: "Noutăți",
    titlu_linie2: null,
    titlu_sufix: ".",
    descriere:
      "Ieșiri, descoperiri și oameni. Însemnări din viața Clubului de Speologie Cristal Oradea.",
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
      "Noutăți, explorări și viața Clubului de Speologie Cristal Oradea.",
    imagineDefault: photos.heroCaveMouth,
  },
  pesteri: {
    slug: "pesteri",
    publica: true,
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
    imagine_alt: "Speolog între stalactite și stalagmite într-o galerie de peșteră",
    card_eticheta: null,
    card_text: null,
    meta_title: "Peșteri",
    meta_description:
      "Peșteri explorate și documentate de Clubul de Speologie Cristal Oradea.",
    imagineDefault: photos.pesteriHero,
  },
  istorie: {
    slug: "istorie",
    publica: true,
    eticheta: CLUB_NAME,
    titlu: "Povestea noastră",
    titlu_linie2: null,
    titlu_sufix: ".",
    descriere:
      "O cronologie a oamenilor, explorărilor și descoperirilor din istoria clubului.",
    cta_text: "Parcurge cronologia",
    cta_href: "#despre",
    cta2_text: null,
    cta2_href: null,
    footer_stanga: "Din arhiva clubului",
    imagine_alt: "Membri ai clubului la un stagiu de speologie",
    card_eticheta: null,
    card_text: null,
    meta_title: "Despre noi",
    meta_description:
      "Povestea Clubului de Speologie Cristal Oradea — context, oameni și cronologie.",
    imagineDefault: photos.stagiu,
  },
  contact: {
    slug: "contact",
    publica: true,
    eticheta: CLUB_NAME,
    titlu: "Hai să vorbim!",
    titlu_linie2: null,
    titlu_sufix: "",
    descriere:
      "Vrei să afli mai multe despre speologie sau să vii cu noi pe teren? Scrie-ne și îți spunem cum poți participa.",
    cta_text: "Trimite un e-mail",
    cta_href: "mailto:contact@speocristal.ro",
    cta2_text: null,
    cta2_href: null,
    footer_stanga: "Oradea · România",
    imagine_alt: "Speolog cu lampă între formațiuni de stalactite",
    card_eticheta: null,
    card_text: null,
    meta_title: "Contact",
    meta_description: "Scrie Clubului de Speologie Cristal Oradea.",
    imagineDefault: photos.contactHero,
  },
  evenimente: {
    slug: "evenimente",
    publica: true,
    eticheta: "Calendar club · Oradea",
    titlu: "Evenimente",
    titlu_linie2: null,
    titlu_sufix: ".",
    descriere:
      "Ieșiri, tabere și întâlniri deschise — ce urmează la Clubul de Speologie Cristal.",
    cta_text: "Vezi calendarul",
    cta_href: "#calendar",
    cta2_text: null,
    cta2_href: null,
    footer_stanga: "Pe teren și în sală",
    imagine_alt: "Grup de speologi la intrarea unei peșteri",
    card_eticheta: null,
    card_text: null,
    meta_title: "Evenimente",
    meta_description:
      "Evenimente și ieșiri ale Clubului de Speologie Cristal Oradea.",
    imagineDefault: photos.caveEntrance,
  },
};

/** Conținut hero gata de afișare (DB + fallback-uri locale). */
export type PaginaHeroContent = PaginaHeroRow & {
  imagineSrc: PaginaHeroImagineSrc;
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
      publica: defaults.publica,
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
    publica: row.publica ?? defaults.publica,
    imagineSrc: row.imagine_url?.trim() || defaults.imagineDefault,
  };
}

export function isPaginaHeroPublica(slug: PaginaHeroSlug, row: PaginaHeroRow | null) {
  return mergePaginaHero(slug, row).publica;
}

const CTA_HREF_RE = /^(#|\/|mailto:|https:\/\/)/i;

export function isValidPaginaHeroCtaHref(value: string) {
  return CTA_HREF_RE.test(value.trim());
}
