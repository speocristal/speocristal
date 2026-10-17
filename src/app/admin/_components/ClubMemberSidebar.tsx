"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardListIcon, HomeIcon, LogOutIcon, UsersIcon } from "lucide-react";
import { logout } from "../actions";
import { Logo } from "@/app/_homeComponents/Logo";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarRail,
  useSidebar,
} from "@/components/admin-ui/sidebar";
import {
  MEMBER_DIRECTORY_PATH,
  MEMBER_HOME_PATH,
  MEMBER_PROFILE_PATH,
  MEMBER_RAPOARTE_PATH,
} from "@/lib/member/paths";

const LINKS = [
  { href: MEMBER_HOME_PATH, label: "Acasă", Icon: HomeIcon, exact: true },
  { href: MEMBER_RAPOARTE_PATH, label: "Rapoarte de tură", Icon: ClipboardListIcon, exact: false },
  { href: MEMBER_DIRECTORY_PATH, label: "Membri club", Icon: UsersIcon, exact: true },
] as const;

function isActive(pathname: string, href: string, exact: boolean) {
  return exact ? pathname === href : pathname.startsWith(href);
}

export function ClubMemberSidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const closeMobile = () => setOpenMobile(false);
  const initials = email.slice(0, 2).toUpperCase();

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              isActive={pathname.startsWith(MEMBER_PROFILE_PATH)}
              tooltip="Contul meu"
              render={<Link href={MEMBER_PROFILE_PATH} onClick={closeMobile} />}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-xs font-medium text-sidebar-primary-foreground">
                {initials}
              </span>
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-medium">Membru club</span>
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
          <SidebarGroupLabel>Club</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {LINKS.map((link) => (
                <SidebarMenuItem key={link.href}>
                  <SidebarMenuButton
                    isActive={isActive(pathname, link.href, link.exact)}
                    tooltip={link.label}
                    render={<Link href={link.href} onClick={closeMobile} />}
                  >
                    <link.Icon />
                    <span>{link.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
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
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href={MEMBER_HOME_PATH} onClick={closeMobile} />}
            >
              <Logo className="size-8 shrink-0 rounded-md" />
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-medium">Speo Cristal</span>
                <span className="truncate text-xs text-sidebar-foreground/70">
                  Membri club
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
