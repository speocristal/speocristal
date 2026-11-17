import type { AdminSession } from "@/lib/admin/auth";

function normalizeUserId(value: string) {
  return value.trim().toLowerCase();
}

/** Contul care a creat înregistrarea (auth.users.id). */
export function isArticolMembruAuthor(userId: string, creat_de: string) {
  if (!userId.trim() || !creat_de.trim()) {
    return false;
  }
  return normalizeUserId(userId) === normalizeUserId(creat_de);
}

/** Panou: autor sau moderator/administrator (nu editorul pe articolele altora). */
export function canManageArticolMembruOnPanel(
  session: Pick<AdminSession, "userId" | "canDeleteClubEntries">,
  creat_de: string,
): boolean {
  return isArticolMembruAuthor(session.userId, creat_de) || session.canDeleteClubEntries;
}

/** Membru: doar autorul — fără butoane la articolele altora. */
export function canManageArticolMembruAsMember(
  session: Pick<AdminSession, "userId">,
  creat_de: string,
): boolean {
  return isArticolMembruAuthor(session.userId, creat_de);
}