"use client";

import { useRouter } from "next/navigation";
import { MailIcon } from "lucide-react";
import { Badge } from "@/components/admin-ui/badge";
import { Button } from "@/components/admin-ui/button";
import { TableCell, TableRow } from "@/components/admin-ui/table";
import type { AvizCavitate } from "@/lib/avize";
import { AVIZE_ADMIN_PATH } from "@/lib/avize";

type AvizeTableRowProps = {
  entry: AvizCavitate;
  onCerere: (entry: AvizCavitate) => void;
};

export function AvizeTableRow({ entry, onCerere }: AvizeTableRowProps) {
  const router = useRouter();
  const detailHref = `${AVIZE_ADMIN_PATH}/${entry.id}`;

  const epuizat = entry.intrari_ramase === 0;
  const partial = entry.intrari_ramase < entry.nr_intrari && !epuizat;

  return (
    <TableRow
      className="cursor-pointer hover:bg-muted/30"
      onClick={() => router.push(detailHref)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          router.push(detailHref);
        }
      }}
      tabIndex={0}
      role="link"
      aria-label={`Detalii ${entry.denumire_cavitate}`}
    >
      <TableCell className="max-w-[16rem] px-4 font-medium lg:max-w-none">
        {entry.denumire_cavitate}
      </TableCell>
      <TableCell className="whitespace-nowrap px-4 tabular-nums text-muted-foreground">
        {entry.nr_inventar}
      </TableCell>
      <TableCell className="px-4 text-right tabular-nums">{entry.nr_intrari}</TableCell>
      <TableCell className="px-4 text-right tabular-nums">
        {partial || epuizat ? (
          <Badge variant={epuizat ? "destructive" : "secondary"} className="rounded-full tabular-nums">
            {entry.intrari_ramase}/{entry.nr_intrari}
          </Badge>
        ) : (
          `${entry.intrari_ramase}/${entry.nr_intrari}`
        )}
      </TableCell>
      <TableCell className="px-4 text-right tabular-nums">{entry.nr_pers}</TableCell>
      <TableCell className="px-4 text-right">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Cerere email pentru ${entry.denumire_cavitate}`}
          onClick={(event) => {
            event.stopPropagation();
            onCerere(entry);
          }}
        >
          <MailIcon />
        </Button>
      </TableCell>
    </TableRow>
  );
}