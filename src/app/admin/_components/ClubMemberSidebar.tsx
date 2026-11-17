"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardListIcon,
  FileTextIcon,
  HomeIcon,
  LogOutIcon,
  MessagesSquareIcon,
  MountainIcon,
  UsersIcon,
} from "lucide-react";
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
import { UserAvatar } from "@/app/admin/_components/UserAvatar";
import type { ProfileAvatarSource } from "@/lib/account/avatar";
import {
  MEMBER_DIRECTORY_PATH,
  MEMBER_HOME_PATH,
  MEMBER_PROFILE_PATH,
  MEMBER_ARTICOLE_PATH,
  MEMBER_DISCUTII_PATH,
  MEMBER_PESTERI_CLUB_PATH,
  MEMBER_RAPOARTE_PATH,
} from "@/lib/member/paths";

const LINKS = [
  { href: MEMBER_HOME_PATH, label: "Acasă", Icon: HomeIcon, exact: true },
  { href: MEMBER_RAPOARTE_PATH, label: "Rapoarte de tură", Icon: ClipboardListIcon, exact: false },
  { href: MEMBER_ARTICOLE_PATH, label: "Articole", Icon: FileTextIcon, exact: false },
  { href: MEMBER_DISCUTII_PATH, label: "Discuții", Icon: MessagesSquareIcon, exact: false },
  {
    href: MEMBER_PESTERI_CLUB_PATH,
    label: "Registru peșteri",
    Icon: MountainIcon,
    exact: false,
  },
  { href: MEMBER_DIRECTORY_PATH, label: "Membri club", Icon: UsersIcon, exact: false },
] as const;

function isActive(pathname: string, href: string, exact: boolean) {
  return exact ? pathname === href : pathname.startsWith(href);
}

export function ClubMemberSidebar({
  email,
  profile,
}: {
  email: string;
  profile: ProfileAvatarSource;
}) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const closeMobile = () => setOpenMobile(false);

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
              <UserAvatar {...profile} email={profile.email || email} />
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
