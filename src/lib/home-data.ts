import { FAQ_ITEMS } from "@/app/_homeComponents/data";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/database.types";

export type HomeFaqEntry = Tables<"home_faq">;
export type HomeSponsorEntry = Tables<"home_sponsori">;

export type HomeFaqItem = {
  title: string;
  content: string;
};

export type HomeSponsorItem = {
  id: number;
  name: string;
  href: string | null;
  logoUrl: string | null;
};

const DEFAULT_SPONSORS: HomeSponsorItem[] = [
  { id: 1, name: "NORDURA", href: "https://example.com/?partner=nordura", logoUrl: null },
  { id: 2, name: "cavora", href: "https://example.com/?partner=cavora", logoUrl: null },
  { id: 3, name: "LUMA", href: "https://example.com/?partner=luma", logoUrl: null },
  { id: 4, name: "ALTERRA", href: "https://example.com/?partner=alterra", logoUrl: null },
  { id: 5, name: "RIVORA", href: "https://example.com/?partner=rivora", logoUrl: null },
  { id: 6, name: "PUNCT", href: "https://example.com/?partner=punct", logoUrl: null },
];

export async function getHomeFaqForPublic(): Promise<HomeFaqItem[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("home_faq")
    .select("intrebare, raspuns")
    .order("ordine", { ascending: true })
    .order("id", { ascending: true });

  if (error || !data?.length) {
    return FAQ_ITEMS.map((item) => ({ title: item.title, content: item.content }));
  }

  return data.map((row) => ({
    title: row.intrebare,
    content: row.raspuns,
  }));
}

export async function getHomeSponsorsForPublic(): Promise<HomeSponsorItem[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("home_sponsori")
    .select("id, nume, url, logo_url")
    .order("ordine", { ascending: true })
    .order("id", { ascending: true });

  if (error || !data?.length) {
    return DEFAULT_SPONSORS;
  }

  return data.map((row) => ({
    id: row.id,
    name: row.nume,
    href: row.url?.trim() || null,
    logoUrl: row.logo_url?.trim() || null,
  }));
}

export async function getHomeAdminContent(): Promise<{
  faq: HomeFaqEntry[];
  sponsori: HomeSponsorEntry[];
}> {
  const supabase = await createClient();
  const [faqRes, sponsoriRes] = await Promise.all([
    supabase.from("home_faq").select("*").order("ordine").order("id"),
    supabase.from("home_sponsori").select("*").order("ordine").order("id"),
  ]);

  return {
    faq: faqRes.data ?? [],
    sponsori: sponsoriRes.data ?? [],
  };
}
