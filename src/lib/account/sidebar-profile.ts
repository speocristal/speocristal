import type { ProfileAvatarSource } from "@/lib/account/avatar";
import type { MemberRecord } from "@/lib/member/auth";

export function sidebarProfileFromMember(
  email: string,
  member: MemberRecord | null,
): ProfileAvatarSource {
  return {
    email: member?.email ?? email,
    prenume: member?.prenume,
    nume: member?.nume,
    avatarUrl: member?.avatarUrl,
  };
}
