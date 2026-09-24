import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLinkIcon, PencilIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import { Card, CardContent } from "@/components/admin-ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import { requireAdmin } from "@/lib/admin/auth";
import { getNoutatiEntries } from "@/lib/noutati";
import { PageHeader } from "../../_components/PageHeader";
import { DeleteNoutateButton } from "./DeleteNoutateButton";

export const metadata: Metadata = { title: "Noutăți" };

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function excerpt(text: string, max = 140) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max).trimEnd()}…` : flat;
}

export default async function AdminNoutatiPage() {
  await requireAdmin();
  const entries = await getNoutatiEntries();

  return (
    <>
      <PageHeader
        title="Noutăți"
        description={
          <>
            {entries.length} {entries.length === 1 ? "noutate" : "noutăți"} ·
            afișate public pe{" "}
            <Link
              href="/noutati"
              target="_blank"
              className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-foreground"
            >
              /noutati
              <ExternalLinkIcon className="size-3" />
            </Link>
          </>
        }
      >
        <Button nativeButton={false} render={<Link href="/admin/noutati/nou" />}>
          <PlusIcon />
          Adaugă noutate
        </Button>
      </PageHeader>

      {entries.length === 0 ? (
        <Card className="border-dashed shadow-none">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Nu există încă noutăți. Adaugă prima noutate.
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Titlu</TableHead>
                <TableHead className="hidden w-64 lg:table-cell">Descriere</TableHead>
                <TableHead className="hidden w-36 lg:table-cell">
                  Creat
                </TableHead>
                <TableHead className="w-24 text-right">
                  <span className="sr-only">Acțiuni</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/admin/noutati/${entry.id}`}
                      className="hover:underline"
                    >
                      {excerpt(entry.titlu, 60)}
                    </Link>
                  </TableCell>
                  <TableCell className="hidden max-w-xl whitespace-normal text-muted-foreground lg:table-cell">
                    {excerpt(entry.descriere)}
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">
                    {dateFormatter.format(new Date(entry.created_at))}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Editează ${entry.titlu}`}
                        nativeButton={false}
                        render={<Link href={`/admin/noutati/${entry.id}`} />}
                      >
                        <PencilIcon />
                      </Button>
                      <DeleteNoutateButton id={entry.id} label={entry.titlu} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
