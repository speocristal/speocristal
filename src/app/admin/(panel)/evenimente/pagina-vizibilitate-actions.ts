"use server";

import { revalidatePath } from "next/cache";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { EVENIMENTE_PUBLIC_PATH } from "@/lib/evenimente";
import { PAGINA_HERO_PUBLIC_PATHS } from "@/lib/pagini-hero";
import { createClient } from "@/lib/supabase/server";

export type EvenimentePaginaVizibilitateState =
  | { error?: string; success?: boolean; publica?: boolean }
  | undefined;

export async function setEvenimentePaginaPublicaAction(
  _previous: EvenimentePaginaVizibilitateState,
  formData: FormData,
): Promise<EvenimentePaginaVizibilitateState> {
  await requireModeratorPanel();

  const publica = formData.get("publica") === "1";
  const supabase = await createClient();

  const { error } = await supabase
    .from("pagini_hero")
    .update({ publica })
    .eq("slug", "evenimente");

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  revalidatePath(EVENIMENTE_PUBLIC_PATH, "layout");
  revalidatePath(PAGINA_HERO_PUBLIC_PATHS.evenimente);
  revalidatePath("/admin/evenimente");

  return { success: true, publica };
}
