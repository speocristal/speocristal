import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import type { MembruDirectorRow } from "@/lib/member/data";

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
              <TableRow key={row.email} className={row.activ ? undefined : "opacity-70"}>
                <TableCell>{displayName(row)}</TableCell>
                <TableCell>{row.email}</TableCell>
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
