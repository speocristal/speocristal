"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PUBLIC_LIST_PAGE_SIZE } from "@/lib/public-list";

type PageResponse<T> = {
  entries: T[];
  total: number;
  hasMore: boolean;
};

function buildSearchParams(
  offset: number,
  filterParams?: Record<string, string | undefined>,
) {
  const params = new URLSearchParams({
    offset: String(offset),
    limit: String(PUBLIC_LIST_PAGE_SIZE),
  });
  if (filterParams) {
    for (const [key, value] of Object.entries(filterParams)) {
      if (value) {
        params.set(key, value);
      }
    }
  }
  return params;
}

export function usePublicInfiniteList<T extends { id: number }>(
  initialEntries: T[],
  initialTotal: number,
  apiPath: string,
  filterParams?: Record<string, string | undefined>,
) {
  const filterKey = JSON.stringify(filterParams ?? {});
  const [entries, setEntries] = useState(initialEntries);
  const [total, setTotal] = useState(initialTotal);
  const [hasMore, setHasMore] = useState(initialEntries.length < initialTotal);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(hasMore);
  const offsetRef = useRef(initialEntries.length);
  const apiPathRef = useRef(apiPath);
  const filterParamsRef = useRef(filterParams);
  const skipFilterFetchRef = useRef(true);

  hasMoreRef.current = hasMore;
  offsetRef.current = entries.length;
  apiPathRef.current = apiPath;
  filterParamsRef.current = filterParams;

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const params = buildSearchParams(offsetRef.current, filterParamsRef.current);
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
      setTotal(data.total);
      setHasMore(data.hasMore);
    } catch {
      setError("Nu s-au putut încărca mai multe. Încearcă din nou.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (skipFilterFetchRef.current) {
      skipFilterFetchRef.current = false;
      return;
    }

    let cancelled = false;
    loadingRef.current = true;
    setLoading(true);
    setError(null);

    void (async () => {
      try {
        const params = buildSearchParams(0, filterParamsRef.current);
        const res = await fetch(`${apiPathRef.current}?${params}`);
        if (!res.ok) {
          throw new Error("Eroare la încărcare");
        }
        const data = (await res.json()) as PageResponse<T>;
        if (cancelled) {
          return;
        }
        setEntries(data.entries);
        setTotal(data.total);
        setHasMore(data.hasMore);
      } catch {
        if (!cancelled) {
          setError("Nu s-au putut filtra articolele. Încearcă din nou.");
        }
      } finally {
        if (!cancelled) {
          loadingRef.current = false;
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [filterKey]);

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

  return { entries, total, hasMore, loading, error, sentinelRef, loadMore };
}
