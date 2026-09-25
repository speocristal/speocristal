import type { PesteraEntry } from "@/lib/pesteri";
import type { PesteraOption } from "./PesteriMultiSelect";

export function toPesteraOptions(entries: PesteraEntry[]): PesteraOption[] {
  return entries.map(({ id, titlu, slug, locatie }) => ({
    id,
    titlu,
    slug,
    locatie,
  }));
}
