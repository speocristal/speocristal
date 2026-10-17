import "server-only";

import { getMembriForRapoartePicker } from "@/lib/member/data";
import { defaultIntocmitForEmail } from "@/lib/member/picker";

/** Nume afișat al utilizatorului curent (rapoarte — întocmit / completat). */
export async function getRaportViewerLabel(email: string) {
  const membri = await getMembriForRapoartePicker();
  return defaultIntocmitForEmail(email, membri);
}
