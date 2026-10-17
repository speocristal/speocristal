"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenIcon,
  CalendarIcon,
  ChevronsUpDownIcon,
  HomeIcon,
  ClipboardListIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MailIcon,
  MountainIcon,
  NewspaperIcon,
  PlusIcon,
  UsersIcon,
} from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import { Logo } from "@/app/_homeComponents/Logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/admin-ui/dropdown-menu";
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
import { logout } from "../actions";

type AdminContentCounts = {
  noutati: number;
  pesteri: number;
  pesteriClub: number;
  evenimente: number;
  istorie: number;
  rapoarteTura: number;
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
    href: "/admin/pesteri-club",
    label: "Registru peșteri",
    Icon: MountainIcon,
    exact: false,
    action: { href: "/admin/pesteri-club/nou", label: "Adaugă în registru" },
    countKey: "pesteriClub" as const,
  },
] as const;

function sidebarLinkActive(pathname: string, href: string, exact: boolean) {
  return exact ? pathname === href : pathname.startsWith(href);
}

export function AdminSidebar({
  email,
  counts,
  showSiteContent = true,
  showMembri = false,
  pendingMembriCount = 0,
}: {
  email: string;
  counts: AdminContentCounts;
  /** false pentru rol editor — ascunde „Conținut site”. */
  showSiteContent?: boolean;
  /** Doar administrator — cereri membri. */
  showMembri?: boolean;
  pendingMembriCount?: number;
}) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const closeMobile = () => setOpenMobile(false);
  const initials = email.slice(0, 2).toUpperCase();

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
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

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <form action={logout} className="w-full">
                  <SidebarMenuButton type="submit" tooltip="Deconectare">
                    <LogOutIcon />
                    <span>Deconectare</span>
                  </SidebarMenuButton>
                </form>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          {showSiteContent ? (
            <SidebarMenuItem className="px-1 pb-2">
              <Button
                className="admin-sidebar-cta h-10"
                nativeButton={false}
                render={<Link href="/admin/noutati/nou" onClick={closeMobile} />}
              >
                <PlusIcon />
                Adaugă noutate
              </Button>
            </SidebarMenuItem>
          ) : (
            <SidebarMenuItem className="px-1 pb-2">
              <Button
                className="admin-sidebar-cta h-10"
                nativeButton={false}
                render={<Link href="/admin/rapoarte/nou" onClick={closeMobile} />}
              >
                <PlusIcon />
                Adaugă raport
              </Button>
            </SidebarMenuItem>
          )}
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    className="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
                  />
                }
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-xs font-medium text-sidebar-primary-foreground">
                  {initials}
                </span>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate text-sm font-medium">Administrator</span>
                  <span className="truncate text-xs text-sidebar-foreground/70">
                    {email}
                  </span>
                </div>
                <ChevronsUpDownIcon className="ml-auto size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side={isMobile ? "bottom" : "right"}
                align="end"
                sideOffset={8}
                className="w-56"
              >
                <DropdownMenuLabel className="truncate font-normal">
                  {email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => {
                    void logout();
                  }}
                >
                  <LogOutIcon />
                  Deconectare
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
