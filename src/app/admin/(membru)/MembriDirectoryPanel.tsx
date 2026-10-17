import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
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

export function MembriDirectoryPanel({ rows }: { rows: MembruDirectorRow[] }) {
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
            <TableRow>
              <TableHead>Nume</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Telefon</TableHead>
              <TableHead>Stare</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id} className={row.activ ? undefined : "opacity-70"}>
                <TableCell>
                  <Link
                    href={memberMembruProfilePath(row.id)}
                    className="flex items-center gap-3 font-medium hover:underline"
                  >
                    <UserAvatar
                      email={row.email}
                      prenume={row.prenume}
                      nume={row.nume}
                      avatarUrl={row.avatarUrl}
                    />
                    {displayName(row)}
                  </Link>
                </TableCell>
                <TableCell>
                  <Link
                    href={memberMembruProfilePath(row.id)}
                    className="text-muted-foreground hover:text-foreground hover:underline"
                  >
                    {row.email}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">{row.telefon ?? "—"}</TableCell>
                <TableCell>{stareLabel(row.activ)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </AdminBentoTile>
    </div>
  );
}
