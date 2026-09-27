"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PUBLIC_LIST_PAGE_SIZE } from "@/lib/public-list";

type PageResponse<T> = {
  entries: T[];
  total: number;
  hasMore: boolean;
};

export function usePublicInfiniteList<T extends { id: number }>(
  initialEntries: T[],
  total: number,
  apiPath: string,
) {
  const [entries, setEntries] = useState(initialEntries);
  const [hasMore, setHasMore] = useState(initialEntries.length < total);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(hasMore);
  const offsetRef = useRef(initialEntries.length);
  const apiPathRef = useRef(apiPath);

  hasMoreRef.current = hasMore;
  offsetRef.current = entries.length;
  apiPathRef.current = apiPath;

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        offset: String(offsetRef.current),
        limit: String(PUBLIC_LIST_PAGE_SIZE),
      });
      const res = await fetch(`${apiPathRef.current}?${params}`);
      if (!res.ok) {
        throw new Error("Eroare la încărcare");
      }
      const data = (await res.json()) as PageResponse<T>;
      setEntries((prev) => {
        const seen = new Set(prev.map((e) => e.id));
        const next = data.entries.filter((e) => !seen.has(e.id));
        return [...prev, ...next];
      });
      setHasMore(data.hasMore);
    } catch {
      setError("Nu s-au putut încărca mai multe. Încearcă din nou.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasMore) return;
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (records) => {
        if (records.some((r) => r.isIntersecting)) {
          void loadMore();
        }
      },
      { rootMargin: "240px 0px", threshold: 0 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  return { entries, hasMore, loading, error, sentinelRef, loadMore };
}
