export const ADMIN_NAV_LABELS: Record<string, string> = {
  acasa: "Acasă",
  faq: "FAQ",
  sponsori: "Sponsori",
  istorie: "Despre noi",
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
  invita: "Invită",
  inactivi: "Inactivi",
  avize: "Avize",
};

export function adminNavLabelFor(segment: string) {
  if (ADMIN_NAV_LABELS[segment]) {
    return ADMIN_NAV_LABELS[segment];
  }

  if (/^\d+$/.test(segment)) {
    return "Raport";
  }
  if (/^[0-9a-f-]{36}$/i.test(segment)) {
    return "Profil membru";
  }
  return segment;
}

export function adminPathSegments(pathname: string) {
  return pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);
}

export function adminParentPath(pathname: string) {
  const segments = adminPathSegments(pathname);
  if (segments.length <= 1) {
    return "/admin";
  }
  return `/admin/${segments.slice(0, -1).join("/")}`;
}

/** Pagină principală de secțiune (ex. /admin/rapoarte), nu sub-rută (ex. /admin/rapoarte/nou). */
export function adminIsSectionRoot(pathname: string) {
  return adminPathSegments(pathname).length <= 1;
}

export function adminSectionTitle(pathname: string) {
  const segments = adminPathSegments(pathname);
  if (segments.length === 0) {
    return "Panou";
  }
  if (segments[0] === "membri" && segments[1] === "inactivi" && segments.length >= 3) {
    return "Profil inactiv";
  }
  return adminNavLabelFor(segments[segments.length - 1]!);
}
