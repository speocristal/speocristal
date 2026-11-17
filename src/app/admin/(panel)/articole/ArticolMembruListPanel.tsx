"use client";

import Link from "next/link";
import Image from "next/image";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import {
  articolMembruDataLabel,
  articolMembruListTitle,
  articolMembruThumbnailUrl,
  type ArticolMembruEntry,
} from "@/lib/articol-membru";

type ArticolMembruListPanelProps = {
  entries: ArticolMembruEntry[];
  basePath: string;
  canCreate?: boolean;
  createHref?: string;
};

export function ArticolMembruListPanel({
  entries,
  basePath,
  canCreate,
  createHref,
}: ArticolMembruListPanelProps) {
  if (entries.length === 0) {
    return (
      <AdminBentoTile className="items-center gap-3 py-16 text-center text-sm text-muted-foreground">
        <p>Nu există încă articole.</p>
        {canCreate && createHref ? (
          <Link href={createHref} className="font-medium text-primary underline-offset-2 hover:underline">
            Adaugă primul articol
          </Link>
        ) : null}
      </AdminBentoTile>
    );
  }

  return (
    <AdminBentoTile className="divide-y divide-border/60 p-0 sm:p-0">
      <ul>
        {entries.map((entry) => {
          const thumb = articolMembruThumbnailUrl(entry);
          const href = `${basePath}/${entry.id}`;

          return (
            <li key={entry.id}>
              <Link
                href={href}
                className="flex items-start gap-4 px-4 py-4 transition-colors hover:bg-muted/30 sm:px-6"
              >
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {thumb ? (
                    <Image
                      src={thumb}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-[10px] text-muted-foreground">
                      —
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium leading-snug text-foreground">{articolMembruListTitle(entry)}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {entry.intocmit} · {articolMembruDataLabel(entry.data_articol)}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </AdminBentoTile>
  );
}