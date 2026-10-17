"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireModeratorPanel } from "@/lib/admin/auth";
import type { Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

function restoreErrorMessage(message: string) {
  const cleaned = message.replace(/^.*ERROR:\s*/i, "").trim();
  if (
    cleaned.startsWith("Slug-ul") ||
    cleaned.startsWith("Versiunea") ||
    cleaned.startsWith("Doar administratorii") ||
    cleaned.startsWith("Tip de conținut")
  ) {
    return cleaned;
  }
  return `Nu s-a putut restaura: ${cleaned}`;
}

function parseRestoreResult(data: Json) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Răspuns invalid la restaurare.");
  }
  const entitate = data.entitate;
  const entitateId = Number(data.entitate_id);
  if ((entitate !== "noutate" && entitate !== "pestera") || !Number.isInteger(entitateId)) {
    throw new Error("Răspuns invalid la restaurare.");
  }
  return { entitate: entitate as "noutate" | "pestera", entitateId };
}

function revalidateContinut(restored: { entitate: "noutate" | "pestera"; entitateId: number }) {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  revalidatePath("/noutati", "layout");
  revalidatePath("/pesteri", "layout");
  revalidatePath("/admin/noutati", "layout");
  revalidatePath("/admin/pesteri", "layout");
  if (restored.entitate === "noutate") {
    revalidatePath(`/admin/noutati/${restored.entitateId}`, "page");
  } else {
    revalidatePath(`/admin/pesteri/${restored.entitateId}`, "page");
  }
}

export async function restoreVersiuneContinut(formData: FormData) {
  await requireModeratorPanel();

  const versiuneId = Number(formData.get("versiuneId"));
  if (!Number.isInteger(versiuneId) || versiuneId <= 0) {
    throw new Error("Versiune invalidă.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("restaureaza_versiune_continut", {
    p_versiune_id: versiuneId,
  });

  if (error) {
    throw new Error(restoreErrorMessage(error.message));
  }

  const restored = parseRestoreResult(data);
  revalidateContinut(restored);

  const path =
    restored.entitate === "noutate"
      ? `/admin/noutati/${restored.entitateId}`
      : `/admin/pesteri/${restored.entitateId}`;
  redirect(`${path}?adminToast=versiune-restaurata`);
}
