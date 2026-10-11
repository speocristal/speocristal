import { REDIRECTIONEAZA_SPEOCRISTAL_URL } from "@/lib/redirectioneaza";

export const SITE_MAIN_NAV = [
  { href: "/", label: "Acasă" },
  { href: "/istorie", label: "Despre noi" },
  { href: "/pesteri", label: "Peșteri" },
  { href: "/noutati", label: "Noutăți" },
  { href: "/evenimente", label: "Evenimente" },
] as const;

export type SiteMainNavLink = (typeof SITE_MAIN_NAV)[number];

export function buildSiteMainNav(options: { evenimenteVisible: boolean }): SiteMainNavLink[] {
  if (options.evenimenteVisible) {
    return [...SITE_MAIN_NAV];
  }
  return SITE_MAIN_NAV.filter((link) => link.href !== "/evenimente");
}

export type SiteNavLink = {
  href: string;
  label: string;
  external?: boolean;
};

/** Link-uri pagini + Contact + Susține 3,5% (subsol). */
export const SITE_FOOTER_NAV: readonly SiteNavLink[] = [
  ...SITE_MAIN_NAV,
  { href: "/contact", label: "Contact" },
  { href: REDIRECTIONEAZA_SPEOCRISTAL_URL, label: "Susține 3,5%", external: true },
];

export function buildSiteFooterNav(options: { evenimenteVisible: boolean }): SiteNavLink[] {
  return [
    ...buildSiteMainNav(options),
    { href: "/contact", label: "Contact" },
    { href: REDIRECTIONEAZA_SPEOCRISTAL_URL, label: "Susține 3,5%", external: true },
  ];
}
