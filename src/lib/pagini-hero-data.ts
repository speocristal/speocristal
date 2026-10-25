import "server-only";

import {
  isPaginaHeroPublica,
  mergePaginaHero,
  type PaginaHeroContent,
  type PaginaHeroRow,
  type PaginaHeroSlug,
  PAGINI_HERO_SLUGS,
} from "@/lib/pagini-hero";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";

export async function getPaginaHeroRow(
  slug: PaginaHeroSlug,
): Promise<PaginaHeroRow | null> {
  // `pagini_hero` e citibil public (RLS) — fără cookies, ca paginile să rămână statice.
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("pagini_hero")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca header-ul paginii: ${error.message}`);
  }

  return data;
}

export async function getPaginaHero(slug: PaginaHeroSlug): Promise<PaginaHeroContent> {
  const row = await getPaginaHeroRow(slug);
  return mergePaginaHero(slug, row);
}

export async function getEvenimentePaginaPublica(): Promise<boolean> {
  const row = await getPaginaHeroRow("evenimente");
  return isPaginaHeroPublica("evenimente", row);
}

export async function getAllPaginiHeroRows(): Promise<PaginaHeroRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pagini_hero")
    .select("*")
    .in("slug", [...PAGINI_HERO_SLUGS]);

  if (error) {
    throw new Error(`Nu s-au putut încărca header-ele: ${error.message}`);
  }

  return data ?? [];
}
