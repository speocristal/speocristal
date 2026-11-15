"use client";

import { useRouter } from "next/navigation";
import { MailIcon } from "lucide-react";
import { Badge } from "@/components/admin-ui/badge";
import { Button } from "@/components/admin-ui/button";
import type { AvizCavitate } from "@/lib/avize";
import { AVIZE_ADMIN_PATH } from "@/lib/avize";

type AvizeMobileListProps = {
  entries: AvizCavitate[];
  onCerere: (entry: AvizCavitate) => void;
};

export function AvizeMobileList({ entries, onCerere }: AvizeMobileListProps) {
  const router = useRouter();

  return (
    <ul className="divide-y divide-border/60 md:hidden">
      {entries.map((entry) => {
        const detailHref = `${AVIZE_ADMIN_PATH}/${entry.id}`;
        const epuizat = entry.intrari_ramase === 0;
        const partial = entry.intrari_ramase < entry.nr_intrari && !epuizat;

        return (
          <li key={entry.id}>
            <div
              role="link"
              tabIndex={0}
              className="flex cursor-pointer items-center gap-2 px-3 py-2.5 active:bg-muted/40"
              onClick={() => router.push(detailHref)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  router.push(detailHref);
                }
              }}
            >
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium leading-snug text-foreground line-clamp-2">
                  {entry.denumire_cavitate}
                </p>
                <p className="mt-0.5 truncate text-[11px] tabular-nums text-muted-foreground">
                  {entry.nr_inventar}
                  <span className="mx-1.5 text-border">·</span>
                  {entry.nr_pers} pers.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {partial || epuizat ? (
                  <Badge
                    variant={epuizat ? "destructive" : "secondary"}
                    className="h-5 rounded-full px-1.5 text-[10px] tabular-nums"
                  >
                    {entry.intrari_ramase}/{entry.nr_intrari}
                  </Badge>
                ) : (
                  <span className="text-[11px] tabular-nums text-muted-foreground">
                    {entry.intrari_ramase}/{entry.nr_intrari}
                  </span>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="size-8 shrink-0"
                  aria-label={`Cerere email pentru ${entry.denumire_cavitate}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onCerere(entry);
                  }}
                >
                  <MailIcon className="size-3.5" />
                </Button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}