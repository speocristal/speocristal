/** Remontează câmpurile client după reload (ex. restaurare versiune). */
export function entryFormSyncKey(
  entry: { id: number; updated_at: string } | undefined,
  extra?: string,
) {
  if (!entry) {
    return "new";
  }
  return extra ? `${entry.id}:${entry.updated_at}:${extra}` : `${entry.id}:${entry.updated_at}`;
}
