import Link from "next/link";
import {
  ArrowRightIcon,
  BookOpenIcon,
  ClipboardListIcon,
  ExternalLinkIcon,
  FileCheckIcon,
  MailIcon,
  MountainIcon,
  NewspaperIcon,
} from "lucide-react";
import { AVIZE_ADMIN_PATH } from "@/lib/avize";
import { Button } from "@/components/admin-ui/button";
import { AdminShell } from "./AdminShell";

const MAIN_ACTIONS = [
  {
    href: "/admin/noutati/nou",
    label: "Adaugă noutate",
    description: "Un articol nou în jurnalul clubului.",
    icon: NewspaperIcon,
  },
  {
    href: "/admin/istorie/nou",
    label: "Adaugă an în istorie",
    description: "Un moment din istoria clubului.",
    icon: BookOpenIcon,
  },
  {
    href: "/admin/contact/mesaje",
    label: "Mesaje de contact",
    description: "Citește mesajele primite de la vizitatori.",
    icon: MailIcon,
  },
] as const;

export function AdminDashboard({
  showSiteContent = true,
  showAvize = false,
}: {
  showSiteContent?: boolean;
  showAvize?: boolean;
}) {
  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Panou</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Ce vrei să faci astăzi?
          </p>
        </div>
        <Button
          variant="outline"
          className="rounded-full border-border/50 bg-background/40"
          nativeButton={false}
          render={<a href="/" target="_blank" rel="noreferrer" />}
        >
          Vezi site-ul
          <ExternalLinkIcon aria-hidden="true" />
          <span className="sr-only"> (se deschide într-o filă nouă)</span>
        </Button>
      </div>

      <section aria-labelledby="club-dashboard-heading" className="space-y-4">
        <div>
          <h2 id="club-dashboard-heading" className="text-lg font-semibold tracking-tight">
            Rapoarte & peșteri
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Rapoarte de tură și registrul intern de peșteri — separate de catalogul public.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/admin/rapoarte"
            className="admin-bento-tile group flex items-center gap-4 p-5 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:p-6 motion-reduce:transform-none"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ClipboardListIcon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-semibold">Rapoarte de tură</span>
              <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                Documentează ieșirile clubului.
              </span>
            </span>
            <ArrowRightIcon
              className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
              aria-hidden="true"
            />
          </Link>
          <Link
            href="/admin/pesteri-club"
            className="admin-bento-tile group flex items-center gap-4 p-5 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:p-6 motion-reduce:transform-none"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <MountainIcon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-semibold">Registru peșteri</span>
              <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                Listă internă (doar nume), fără legătură cu paginile de pe site.
              </span>
            </span>
            <ArrowRightIcon
              className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
              aria-hidden="true"
            />
          </Link>
        </div>
      </section>

      {showAvize ? (
        <section aria-labelledby="avize-dashboard-heading" className="space-y-4">
          <div>
            <h2 id="avize-dashboard-heading" className="text-lg font-semibold tracking-tight">
              Avize
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Registru intern: cavități, numere de inventar, intrări rămase.
            </p>
          </div>
          <Link
            href={AVIZE_ADMIN_PATH}
            className="admin-bento-tile group flex items-center gap-4 p-5 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:p-6 motion-reduce:transform-none"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <FileCheckIcon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-semibold">Avize</span>
              <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                Listă cu avizele pe cavități și consumul de intrări.
              </span>
            </span>
            <ArrowRightIcon
              className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
              aria-hidden="true"
            />
          </Link>
        </section>
      ) : null}

      {showSiteContent ? (
        <nav aria-label="Acțiuni principale" className="grid gap-4 sm:grid-cols-2">
          {MAIN_ACTIONS.map((action, index) => (
            <Link
              key={action.href}
              href={action.href}
              className="admin-bento-tile group flex items-center gap-4 p-5 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:p-6 motion-reduce:transform-none"
            >
              <span
                className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${
                  index === 0
                    ? "bg-primary text-primary-foreground"
                    : "bg-primary/10 text-primary"
                }`}
              >
                <action.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold">{action.label}</span>
                <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                  {action.description}
                </span>
              </span>
              <ArrowRightIcon
                className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
                aria-hidden="true"
              />
            </Link>
          ))}
        </nav>
      ) : null}
    </AdminShell>
  );
}
