import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import { TelefonLink } from "@/app/admin/_components/TelefonLink";
import { UserAvatar } from "@/app/admin/_components/UserAvatar";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import type { MembruDirectorRow } from "@/lib/member/data";
import { memberMembruProfilePath } from "@/lib/member/paths";

function displayName(row: MembruDirectorRow) {
  if (row.prenume?.trim() && row.nume?.trim()) {
    return `${row.prenume.trim()} ${row.nume.trim()}`;
  }
  return "—";
}

function stareLabel(activ: boolean) {
  return activ ? "Activ" : "Inactiv";
}

function sortMembriDirectorRows(a: MembruDirectorRow, b: MembruDirectorRow) {
  const nameA = displayName(a);
  const nameB = displayName(b);
  if (nameA === "—" && nameB !== "—") return 1;
  if (nameA !== "—" && nameB === "—") return -1;
  return nameA.localeCompare(nameB, "ro");
}

export function MembriDirectoryPanel({ rows }: { rows: MembruDirectorRow[] }) {
  const sorted = [...rows].sort(sortMembriDirectorRows);
  const activeCount = rows.filter((r) => r.activ).length;
  const inactiveCount = rows.length - activeCount;

  if (rows.length === 0) {
    return (
      <AdminBentoTile className="py-12 text-center text-sm text-muted-foreground">
        Niciun membru în registru.
      </AdminBentoTile>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {activeCount} {activeCount === 1 ? "activ" : "activi"}
        {inactiveCount > 0
          ? ` · ${inactiveCount} ${inactiveCount === 1 ? "inactiv" : "inactivi"}`
          : ""}
      </p>
      <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
        <Table className="admin-bento-table">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="h-11 px-5">Nume</TableHead>
              <TableHead className="px-5">Telefon</TableHead>
              <TableHead className="px-5">Stare</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((row) => (
              <TableRow
                key={row.id}
                className={row.activ ? undefined : "opacity-70"}
              >
                <TableCell className="px-5">
                  <Link
                    href={memberMembruProfilePath(row.id)}
                    className="group flex items-center gap-3 font-medium text-foreground"
                  >
                    <UserAvatar
                      email={row.email}
                      prenume={row.prenume}
                      nume={row.nume}
                      avatarUrl={row.avatarUrl}
                    />
                    <span className="group-hover:underline">{displayName(row)}</span>
                  </Link>
                </TableCell>
                <TableCell className="px-5">
                  <TelefonLink telefon={row.telefon} className="text-muted-foreground" />
                </TableCell>
                <TableCell className="px-5">{stareLabel(row.activ)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </AdminBentoTile>
    </div>
  );
}
