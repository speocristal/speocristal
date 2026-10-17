import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLinkIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Badge } from "@/components/admin-ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { getContactMessages } from "@/lib/contact-messages-data";

export const metadata: Metadata = { title: "Mesaje contact" };

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default async function AdminContactMesajePage() {
  await requireModeratorPanel();

  let messages: Awaited<ReturnType<typeof getContactMessages>> = [];
  let loadError: string | null = null;

  try {
    messages = await getContactMessages();
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Nu s-au putut încărca mesajele.";
  }

  return (
    <AdminShell section="contact">
      <AdminPageIntro
        title="Mesaje contact"
        description={
          <>
            Trimise din formularul public{" "}
            <Link
              href="/contact"
              target="_blank"
              className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-foreground"
            >
              /contact
              <ExternalLinkIcon className="size-3" />
            </Link>
            . Cele mai recente apar primele.
          </>
        }
      />

      {loadError ? (
        <AdminBentoTile className="text-sm text-destructive">
          <p role="alert">{loadError}</p>
          {process.env.NODE_ENV !== "production" ? (
            <p className="mt-2 text-muted-foreground">
              Asigură-te că ești autentificat ca admin și că migrarea RLS pentru{" "}
              <code className="text-xs">contact_messages</code> e aplicată.
            </p>
          ) : null}
        </AdminBentoTile>
      ) : messages.length === 0 ? (
        <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
          Nu există încă mesaje din formular.
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <Table className="admin-bento-table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 w-[11rem] shrink-0 px-5">Data</TableHead>
                <TableHead className="w-[10rem] px-5">Nume</TableHead>
                <TableHead className="hidden w-[12rem] px-5 sm:table-cell">Email</TableHead>
                <TableHead className="px-5">Mesaj</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {messages.map((message) => (
                <TableRow key={message.id}>
                  <TableCell className="align-top px-5 py-4 text-sm tabular-nums text-muted-foreground">
                    {dateFormatter.format(new Date(message.created_at))}
                    {message.email_sent_at ? (
                      <Badge variant="secondary" className="mt-2 block w-fit text-[10px]">
                        Email trimis
                      </Badge>
                    ) : message.email_error ? (
                      <Badge variant="destructive" className="mt-2 block w-fit text-[10px]">
                        Email eșuat
                      </Badge>
                    ) : null}
                  </TableCell>
                  <TableCell className="align-top px-5 py-4 font-medium">
                    {message.nume}
                  </TableCell>
                  <TableCell className="hidden align-top px-5 py-4 sm:table-cell">
                    <a
                      href={`mailto:${message.email}`}
                      className="break-all text-sm underline-offset-4 hover:underline"
                    >
                      {message.email}
                    </a>
                  </TableCell>
                  <TableCell className="align-top px-5 py-4 text-sm leading-relaxed whitespace-pre-wrap">
                    {message.mesaj}
                    <p className="mt-3 text-xs text-muted-foreground sm:hidden">
                      <a href={`mailto:${message.email}`} className="underline-offset-4 hover:underline">
                        {message.email}
                      </a>
                    </p>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </AdminBentoTile>
      )}
    </AdminShell>
  );
}
