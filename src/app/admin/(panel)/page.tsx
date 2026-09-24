import Link from "next/link";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarRangeIcon,
  ClockIcon,
  NewspaperIcon,
  PlusIcon,
} from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/admin-ui/card";
import { requireAdmin } from "@/lib/admin/auth";
import { formatAn } from "@/lib/istorie";
import { stripHtml } from "@/lib/noutati";
import { getIstorieEntries } from "@/lib/istorie-data";
import { getNoutatiEntries } from "@/lib/noutati-data";
import { PageHeader } from "../_components/PageHeader";

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default async function AdminHomePage() {
  await requireAdmin();
  const [istorie, noutati] = await Promise.all([
    getIstorieEntries(),
    getNoutatiEntries(),
  ]);
  const first = istorie[0];
  const last = istorie[istorie.length - 1];
  const latestIstorie = [...istorie]
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 5);
  const latestNoutati = noutati.slice(0, 5);

  return (
    <>
      <PageHeader
        title="Panou"
        description="Modificările se publică imediat pe site, fără redeploy."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Intrări în istorie</CardDescription>
            <CardTitle className="text-3xl tabular-nums">{istorie.length}</CardTitle>
            <CardAction>
              <BookOpenIcon className="size-5 text-muted-foreground" />
            </CardAction>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Perioadă acoperită</CardDescription>
            <CardTitle className="text-3xl tabular-nums">
              {first && last ? `${first.an}–${last.an_sfarsit ?? last.an}` : "—"}
            </CardTitle>
            <CardAction>
              <CalendarRangeIcon className="size-5 text-muted-foreground" />
            </CardAction>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Noutăți publicate</CardDescription>
            <CardTitle className="text-3xl tabular-nums">{noutati.length}</CardTitle>
            <CardAction>
              <NewspaperIcon className="size-5 text-muted-foreground" />
            </CardAction>
          </CardHeader>
        </Card>
        <Card className="sm:col-span-2 xl:col-span-1">
          <CardHeader>
            <CardDescription>Ultima modificare</CardDescription>
            <CardTitle className="text-3xl">
              {latestIstorie[0]
                ? dateFormatter.format(new Date(latestIstorie[0].updated_at))
                : "—"}
            </CardTitle>
            <CardAction>
              <ClockIcon className="size-5 text-muted-foreground" />
            </CardAction>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Noutăți</CardTitle>
            <CardDescription>
              Ultimele știri și actualizări publicate pe site.
            </CardDescription>
            <CardAction>
              <Button
                size="sm"
                nativeButton={false}
                render={<Link href="/admin/noutati/nou" />}
              >
                <PlusIcon />
                Adaugă noutate
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {latestNoutati.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nu există încă noutăți.
              </p>
            ) : (
              <ul className="divide-y">
                {latestNoutati.map((entry) => (
                  <li key={entry.id}>
                    <Link
                      href={`/admin/noutati/${entry.id}`}
                      className="-mx-2 flex items-center gap-4 rounded-md px-2 py-2.5 text-sm transition-colors hover:bg-muted"
                    >
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {entry.titlu}
                      </span>
                      <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                        {dateFormatter.format(new Date(entry.created_at))}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
          <CardFooter>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href="/admin/noutati" />}
            >
              Toate noutățile
              <ArrowRightIcon />
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Istorie</CardTitle>
            <CardDescription>
              Cronologia clubului, o intrare per an sau interval de ani.
            </CardDescription>
            <CardAction>
              <Button
                size="sm"
                nativeButton={false}
                render={<Link href="/admin/istorie/nou" />}
              >
                <PlusIcon />
                Adaugă an
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {latestIstorie.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nu există încă intrări.
              </p>
            ) : (
              <ul className="divide-y">
                {latestIstorie.map((entry) => (
                  <li key={entry.id}>
                    <Link
                      href={`/admin/istorie/${entry.id}`}
                      className="-mx-2 flex items-center gap-4 rounded-md px-2 py-2.5 text-sm transition-colors hover:bg-muted"
                    >
                      <span className="w-24 shrink-0 font-medium tabular-nums">
                        {formatAn(entry.an, entry.an_sfarsit)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-muted-foreground">
                        {stripHtml(entry.descriere).replace(/\s+/g, " ")}
                      </span>
                      <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                        {dateFormatter.format(new Date(entry.updated_at))}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
          <CardFooter>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href="/admin/istorie" />}
            >
              Toate intrările
              <ArrowRightIcon />
            </Button>
          </CardFooter>
        </Card>
      </div>

      <Card className="border-dashed shadow-none">
        <CardHeader>
          <CardTitle>Urmează</CardTitle>
          <CardDescription>Secțiuni care vor putea fi editate de aici.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            <li>Textele de pe prima pagină</li>
            <li>Întrebări frecvente</li>
            <li>Testimoniale</li>
            <li>Galerie foto</li>
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
