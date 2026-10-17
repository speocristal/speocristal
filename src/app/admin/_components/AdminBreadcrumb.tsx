"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/admin-ui/breadcrumb";

const LABELS: Record<string, string> = {
  acasa: "Acasă",
  faq: "FAQ",
  sponsori: "Sponsori",
  istorie: "Despre noi",
  descriere: "Descriere",
  noutati: "Noutăți",
  pesteri: "Peșteri (site)",
  "pesteri-club": "Registru peșteri",
  evenimente: "Evenimente",
  rapoarte: "Rapoarte de tură",
  sterase: "Istoric șterse",
  contact: "Contact",
  mesaje: "Mesaje",
  header: "Header pagină",
  profil: "Contul meu",
  membri: "Membri club",
  membru: "Club",
  nou: "Adaugă",
  edit: "Editează",
};

function labelFor(segment: string) {
  if (LABELS[segment]) {
    return LABELS[segment];
  }

  if (/^\d+$/.test(segment)) {
    return "Raport";
  }
  if (/^[0-9a-f-]{36}$/i.test(segment)) {
    return "Profil membru";
  }
  return segment;
}

export function AdminBreadcrumb() {
  const pathname = usePathname();
  const segments = pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);

  const crumbs = [
    { href: "/admin", label: "Panou" },
    ...segments.map((segment, index) => ({
      href: `/admin/${segments.slice(0, index + 1).join("/")}`,
      label: labelFor(segment),
    })),
  ];

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;

          return (
            <Fragment key={crumb.href}>
              {index > 0 ? <BreadcrumbSeparator /> : null}
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link href={crumb.href} />}>
                    {crumb.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
