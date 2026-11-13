export const DEFAULT_SITE_ORIGIN = "https://speocristal.ro";

export function resolveSiteOrigin(envValue?: string | null) {
  const raw = envValue?.trim();
  if (!raw) {
    return DEFAULT_SITE_ORIGIN;
  }

  const withScheme = raw.startsWith("http") ? raw : `https://${raw}`;

  try {
    return new URL(withScheme).origin;
  } catch {
    return DEFAULT_SITE_ORIGIN;
  }
}

export function authConfirmPath(type: "invite" | "recovery") {
  return `/admin/auth/confirm?type=${type}`;
}

export function authConfirmUrl(type: "invite" | "recovery", envValue?: string | null) {
  return `${resolveSiteOrigin(envValue)}${authConfirmPath(type)}`;
}
