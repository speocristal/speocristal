"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ChevronRightIcon, MessageCircleIcon, MessagesSquareIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { createClient } from "@/lib/supabase/client";
import type { DiscutieTemaListRow } from "@/lib/discutii-data";
import { formatDiscutieDateTime } from "./discutii-datetime";

export function DiscutieTemeList({
  initialTeme,
  basePath,
}: {
  initialTeme: DiscutieTemaListRow[];
  basePath: string;
}) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("discutii-teme-list")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "discutii_teme" },
        () => {
          router.refresh();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [router]);

  if (initialTeme.length === 0) {
    return (
      <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
        Nu există încă discuții. Deschide prima temă.
      </AdminBentoTile>
    );
  }

  return (
    <AdminBentoTile className="raport-detail-card gap-0 overflow-hidden p-0 sm:p-0">
      <ul className="divide-y divide-border/60">
        {initialTeme.map((tema) => (
          <li key={tema.id}>
            <Link
              href={`${basePath}/${tema.id}`}
              className="group flex items-center gap-3 px-4 py-4 transition-colors hover:bg-muted/35 sm:gap-4 sm:px-5"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border/60 bg-background/80 text-muted-foreground shadow-sm transition-colors group-hover:text-foreground">
                <MessageCircleIcon className="size-5" aria-hidden />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium leading-snug text-foreground">
                  {tema.titlu}
                </span>
                <span className="mt-1 block truncate text-sm text-muted-foreground">
                  {tema.ultimul_mesaj?.trim() ||
                    tema.descriere.trim() ||
                    "Discuție nouă — fără mesaje încă"}
                </span>
                <span className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground sm:hidden">
                  <span>{tema.comentarii_count} mesaje</span>
                  <span aria-hidden>·</span>
                  <time dateTime={tema.ultimul_comentariu_la}>
                    {formatDiscutieDateTime(tema.ultimul_comentariu_la)}
                  </time>
                </span>
              </span>

              <span className="hidden shrink-0 flex-col items-end gap-2 sm:flex">
                <time
                  className="text-xs tabular-nums text-muted-foreground"
                  dateTime={tema.ultimul_comentariu_la}
                >
                  {formatDiscutieDateTime(tema.ultimul_comentariu_la)}
                </time>
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                  <MessagesSquareIcon className="size-3.5" aria-hidden />
                  {tema.comentarii_count}
                </span>
              </span>

              <ChevronRightIcon
                className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </AdminBentoTile>
  );
}