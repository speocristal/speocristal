"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenIcon,
  CalendarIcon,
  ChevronsUpDownIcon,
  HomeIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MailIcon,
  MountainIcon,
  NewspaperIcon,
  PlusIcon,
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
  useSidebar,
} from "@/components/admin-ui/sidebar";
import { logout } from "../actions";

type AdminContentCounts = {
  noutati: number;
  pesteri: number;
  evenimente: number;
  istorie: number;
};

const CONTENT_LINKS = [
  { href: "/admin", label: "Panou", Icon: LayoutDashboardIcon, exact: true },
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
    href: "/admin/pesteri",
    label: "Peșteri",
    Icon: MountainIcon,
    exact: false,
    action: { href: "/admin/pesteri/nou", label: "Adaugă peșteră" },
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
] as const;

export function AdminSidebar({
  email,
  counts,
}: {
  email: string;
  counts: AdminContentCounts;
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
          <SidebarGroupLabel>Conținut</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {CONTENT_LINKS.map((link) => {
                const active = link.exact
                  ? pathname === link.href
                  : pathname.startsWith(link.href);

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
                        {link.href === "/admin/pesteri" ? (
                          <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
                            {counts.pesteri}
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
