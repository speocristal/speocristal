"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PencilIcon } from "lucide-react";
import { Badge } from "@/components/admin-ui/badge";
import { Button } from "@/components/admin-ui/button";
import { TableCell, TableRow } from "@/components/admin-ui/table";
import type { AvizCavitate } from "@/lib/avize";
import { AVIZE_ADMIN_PATH } from "@/lib/avize";

type AvizeTableRowProps = {
  entry: AvizCavitate;
};

export function AvizeTableRow({ entry }: AvizeTableRowProps) {
  const router = useRouter();
  const detailHref = `${AVIZE_ADMIN_PATH}/${entry.id}`;
  const editHref = `${detailHref}/edit`;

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
            {entry.intrari_ramase}
          </Badge>
        ) : (
          entry.intrari_ramase
        )}
      </TableCell>
      <TableCell className="px-4 text-right tabular-nums">{entry.nr_pers}</TableCell>
      <TableCell className="px-4 text-right">
        <Button
          nativeButton={false}
          variant="ghost"
          size="icon-sm"
          render={<Link href={editHref} onClick={(event) => event.stopPropagation()} />}
          aria-label={`Editează ${entry.denumire_cavitate}`}
        >
          <PencilIcon />
        </Button>
      </TableCell>
    </TableRow>
  );
}