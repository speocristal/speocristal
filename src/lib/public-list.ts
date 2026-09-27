/** Număr de carduri pe „pagină” (încărcare inițială + la scroll). */
export const PUBLIC_LIST_PAGE_SIZE = 9;

export function paginatePublicList<T>(items: T[], offset: number, limit: number) {
  const safeOffset = Math.max(0, offset);
  const safeLimit = Math.min(Math.max(1, limit), PUBLIC_LIST_PAGE_SIZE);
  const entries = items.slice(safeOffset, safeOffset + safeLimit);
  return {
    entries,
    total: items.length,
    offset: safeOffset,
    hasMore: safeOffset + entries.length < items.length,
  };
}
