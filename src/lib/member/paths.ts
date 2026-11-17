export const ADMIN_PROFILE_PATH = "/admin/profil";
export const MEMBER_HOME_PATH = "/admin/membru";
export const MEMBER_RAPOARTE_PATH = "/admin/membru/rapoarte";
export const MEMBER_ARTICOLE_PATH = "/admin/membru/articole";
export const MEMBER_PESTERI_CLUB_PATH = "/admin/membru/pesteri-club";
export const MEMBER_DISCUTII_PATH = "/admin/membru/discutii";
export const MEMBER_DIRECTORY_PATH = "/admin/membru/membri";

export function adminMembruProfilePath(id: string) {
  return `/admin/membri/${id}`;
}

export function adminMembruInactivProfilePath(key: string) {
  return `/admin/membri/inactivi/${encodeURIComponent(key)}`;
}

export function memberMembruProfilePath(id: string) {
  return `/admin/membru/membri/${id}`;
}
export const MEMBER_PROFILE_PATH = "/admin/membru/profil";
export const MEMBER_SETUP_PATH = "/admin/cont-nou";
export const MEMBER_PASSWORD_RESET_PATH = "/admin/parola-noua";

/** Alias-uri pe care le trimit uneori invitații — redirecționăm spre activare cont. */
export const MEMBER_SETUP_ALIAS_PATHS = ["/admin/register", "/admin/inregistrare"] as const;
