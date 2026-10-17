export const ADMIN_PROFILE_PATH = "/admin/profil";
export const MEMBER_HOME_PATH = "/admin/membru";
export const MEMBER_RAPOARTE_PATH = "/admin/membru/rapoarte";
export const MEMBER_DIRECTORY_PATH = "/admin/membru/membri";

export function adminMembruProfilePath(id: string) {
  return `/admin/membri/${id}`;
}

export function memberMembruProfilePath(id: string) {
  return `/admin/membru/membri/${id}`;
}
export const MEMBER_PROFILE_PATH = "/admin/membru/profil";
export const MEMBER_SETUP_PATH = "/admin/cont-nou";
