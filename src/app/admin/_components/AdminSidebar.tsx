"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenIcon,
  CalendarIcon,
  HomeIcon,
  ClipboardListIcon,
  FileCheckIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MailIcon,
  MessagesSquareIcon,
  MountainIcon,
  NewspaperIcon,
  PlusIcon,
  UsersIcon,
} from "lucide-react";
import { Logo } from "@/app/_homeComponents/Logo";
import { ADMIN_PROFILE_PATH } from "@/lib/member/paths";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/admin-ui/sidebar";
import type { ProfileAvatarSource } from "@/lib/account/avatar";
import { UserAvatar } from "@/app/admin/_components/UserAvatar";
import type { AdminRole } from "@/lib/admin/auth";
import { AVIZE_ADMIN_PATH } from "@/lib/avize";
import { logout } from "../actions";

type AdminContentCounts = {
  noutati: number;
  pesteri: number;
  pesteriClub: number;
  evenimente: number;
  istorie: number;
  rapoarteTura: number;
  articoleMembru: number;
  discutii: number;
};

const DASHBOARD_LINK = {
  href: "/admin",
  label: "Panou",
  Icon: LayoutDashboardIcon,
  exact: true,
} as const;

const CONTENT_LINKS = [
  {
    href: "/admin/acasa/faq",
    label: "Acasă",
    Icon: HomeIcon,
    exact: false,
  },
  {
    href: "/admin/noutati",
    label: "Noutăți",
    Icon: NewspaperIcon,
    exact: false,
    action: { href: "/admin/noutati/nou", label: "Adaugă noutate" },
  },
  {
    href: "/admin/evenimente",
    label: "Evenimente",
    Icon: CalendarIcon,
    exact: false,
    action: { href: "/admin/evenimente/nou", label: "Adaugă eveniment" },
  },
  {
    href: "/admin/istorie",
    label: "Despre noi",
    Icon: BookOpenIcon,
    exact: false,
    action: { href: "/admin/istorie/nou", label: "Adaugă an" },
  },
  {
    href: "/admin/contact",
    label: "Contact",
    Icon: MailIcon,
    exact: false,
  },
  {
    href: "/admin/pesteri",
    label: "Peșteri (site)",
    Icon: MountainIcon,
    exact: false,
    action: { href: "/admin/pesteri/nou", label: "Adaugă peșteră pe site" },
    countKey: "pesteri" as const,
  },
] as const;

const CLUB_LINKS = [
  {
    href: "/admin/rapoarte",
    label: "Rapoarte de tură",
    Icon: ClipboardListIcon,
    exact: false,
    action: { href: "/admin/rapoarte/nou", label: "Adaugă raport" },
    countKey: "rapoarteTura" as const,
  },
  {
    href: "/admin/articole",
    label: "Articole",
    Icon: FileTextIcon,
    exact: false,
    action: { href: "/admin/articole/nou", label: "Articol nou" },
    countKey: "articoleMembru" as const,
  },
  {
    href: "/admin/discutii",
    label: "Discuții",
    Icon: MessagesSquareIcon,
    exact: false,
    action: { href: "/admin/discutii/nou", label: "Temă nouă" },
    countKey: "discutii" as const,
  },
  {
    href: "/admin/pesteri-club",
    label: "Registru peșteri",
    Icon: MountainIcon,
    exact: false,
    action: { href: "/admin/pesteri-club/nou", label: "Adaugă în registru" },
    countKey: "pesteriClub" as const,
  },
] as const;

function sidebarLinkActive(pathname: string, href: string, exact: boolean) {
  if (exact) {
    return pathname === href;
  }
  // Segment complet: "/admin/pesteri" nu trebuie să se potrivească cu "/admin/pesteri-club".
  return pathname === href || pathname.startsWith(`${href}/`);
}

function profileDisplayName(profile: ProfileAvatarSource, email: string): string {
  const prenume = profile.prenume?.trim();
  const nume = profile.nume?.trim();
  if (prenume && nume) {
    return `${prenume} ${nume}`;
  }
  if (prenume) {
    return prenume;
  }
  if (nume) {
    return nume;
  }
  return email;
}

export function AdminSidebar({
  email,
  profile,
  counts,
  showSiteContent = true,
  showMembri = false,
  showAvize = false,
  pendingMembriCount = 0,
  panelRole = "admin",
}: {
  email: string;
  profile: ProfileAvatarSource;
  counts: AdminContentCounts;
  /** false pentru editor club — ascunde „Conținut site”. */
  showSiteContent?: boolean;
  showMembri?: boolean;
  /** true doar pentru administrator — secțiunea Avize. */
  showAvize?: boolean;
  pendingMembriCount?: number;
  panelRole?: AdminRole;
}) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const closeMobile = () => setOpenMobile(false);
  const displayName = profileDisplayName(profile, email);

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              isActive={pathname.startsWith(ADMIN_PROFILE_PATH)}
              tooltip="Contul meu"
              render={<Link href={ADMIN_PROFILE_PATH} onClick={closeMobile} />}
            >
              <UserAvatar {...profile} email={profile.email || email} />
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-medium">{displayName}</span>
                <span className="truncate text-xs text-sidebar-foreground/70">
                  {email}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={sidebarLinkActive(pathname, DASHBOARD_LINK.href, DASHBOARD_LINK.exact)}
                  tooltip={DASHBOARD_LINK.label}
                  render={<Link href={DASHBOARD_LINK.href} onClick={closeMobile} />}
                >
                  <DASHBOARD_LINK.Icon />
                  <span>{DASHBOARD_LINK.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {showSiteContent ? (
          <>
            <SidebarSeparator className="mx-0" />

            <SidebarGroup>
              <SidebarGroupLabel>Conținut site</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {CONTENT_LINKS.map((link) => {
                const active = sidebarLinkActive(pathname, link.href, link.exact);

                return (
                  <SidebarMenuItem key={link.href}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={link.label}
                      render={<Link href={link.href} onClick={closeMobile} />}
                    >
                      <link.Icon />
                      <span className="flex flex-1 items-center justify-between gap-2">
                        <span>{link.label}</span>
                        {link.href === "/admin/noutati" ? (
                          <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
                            {counts.noutati}
                          </span>
                        ) : null}
                        {link.href === "/admin/evenimente" ? (
                          <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
                            {counts.evenimente}
                          </span>
                        ) : null}
                        {link.href === "/admin/istorie" ? (
                          <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
                            {counts.istorie}
                          </span>
                        ) : null}
                        {"countKey" in link && link.countKey === "pesteri" ? (
                          <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
                            {counts.pesteri}
                          </span>
                        ) : null}
                      </span>
                    </SidebarMenuButton>
                    {"action" in link ? (
                      <SidebarMenuAction
                        showOnHover
                        render={
                          <Link
                            href={link.action.href}
                            aria-label={link.action.label}
                            title={link.action.label}
                            onClick={closeMobile}
                          />
                        }
                      >
                        <PlusIcon />
                      </SidebarMenuAction>
                    ) : null}
                  </SidebarMenuItem>
                );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        ) : null}

        <SidebarSeparator className="mx-0" />

        <SidebarGroup>
          <SidebarGroupLabel>Rapoarte & peșteri</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {CLUB_LINKS.map((link) => (
                <SidebarMenuItem key={link.href}>
                  <SidebarMenuButton
                    isActive={sidebarLinkActive(pathname, link.href, link.exact)}
                    tooltip={link.label}
                    render={<Link href={link.href} onClick={closeMobile} />}
                  >
                    <link.Icon />
                    <span className="flex flex-1 items-center justify-between gap-2">
                      <span>{link.label}</span>
                      <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
                        {counts[link.countKey]}
                      </span>
                    </span>
                  </SidebarMenuButton>
                  {"action" in link ? (
                    <SidebarMenuAction
                      showOnHover
                      render={
                        <Link
                          href={link.action.href}
                          aria-label={link.action.label}
                          title={link.action.label}
                          onClick={closeMobile}
                        />
                      }
                    >
                      <PlusIcon />
                    </SidebarMenuAction>
                  ) : null}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {showAvize ? (
          <>
            <SidebarSeparator className="mx-0" />
            <SidebarGroup>
              <SidebarGroupLabel>Administrare</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      isActive={sidebarLinkActive(pathname, AVIZE_ADMIN_PATH, false)}
                      tooltip="Avize"
                      render={<Link href={AVIZE_ADMIN_PATH} onClick={closeMobile} />}
                    >
                      <FileCheckIcon />
                      <span>Avize</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        ) : null}

        {showMembri ? (
          <>
            <SidebarSeparator className="mx-0" />
            <SidebarGroup>
              <SidebarGroupLabel>Membri</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      isActive={sidebarLinkActive(pathname, "/admin/membri", false)}
                      tooltip="Membri club"
                      render={<Link href="/admin/membri" onClick={closeMobile} />}
                    >
                      <UsersIcon />
                      <span className="flex flex-1 items-center justify-between gap-2">
                        <span>Membri club</span>
                        {pendingMembriCount > 0 ? (
                          <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
                            {pendingMembriCount}
                          </span>
                        ) : null}
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        ) : null}

      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <form action={logout} className="w-full">
              <SidebarMenuButton type="submit" tooltip="Deconectare">
                <LogOutIcon />
                <span>Deconectare</span>
              </SidebarMenuButton>
            </form>
          </SidebarMenuItem>
          <SidebarMenuItem className="max-md:hidden">
            <SidebarMenuButton
              size="lg"
              render={<Link href="/admin" onClick={closeMobile} />}
            >
              <Logo className="size-8 shrink-0 rounded-md" />
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-medium">Speo Cristal</span>
                <span className="truncate text-xs text-sidebar-foreground/70">
                  Administrare
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
