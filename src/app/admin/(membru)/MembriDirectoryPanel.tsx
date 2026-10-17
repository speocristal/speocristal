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

export function MembriDirectoryPanel({ rows }: { rows: MembruDirectorRow[] }) {
  if (rows.length === 0) {
    return (
      <AdminBentoTile className="py-12 text-center text-sm text-muted-foreground">
        Niciun membru activ în registru.
      </AdminBentoTile>
    );
  }

  return (
    <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
      <Table className="admin-bento-table">
        <TableHeader>
          <TableRow>
            <TableHead>Nume</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Telefon</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.email}>
              <TableCell>{displayName(row)}</TableCell>
              <TableCell>{row.email}</TableCell>
              <TableCell className="text-muted-foreground">{row.telefon ?? "—"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </AdminBentoTile>
  );
}
