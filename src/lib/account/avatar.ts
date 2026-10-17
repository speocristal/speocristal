export type ProfileAvatarSource = {
  email: string;
  prenume?: string | null;
  nume?: string | null;
  avatarUrl?: string | null;
};

/** Inițiale pentru avatar (prenume + nume, altfel email). */
export function profileAvatarInitials(source: ProfileAvatarSource) {
  const prenume = source.prenume?.trim();
  const nume = source.nume?.trim();
  if (prenume && nume) {
    return `${prenume[0] ?? ""}${nume[0] ?? ""}`.toUpperCase();
  }
  if (prenume && prenume.length >= 2) {
    return prenume.slice(0, 2).toUpperCase();
  }
  if (nume && nume.length >= 2) {
    return nume.slice(0, 2).toUpperCase();
  }
  const email = source.email.trim();
  return email ? email.slice(0, 2).toUpperCase() : "?";
}

export function profileAvatarUrl(source: ProfileAvatarSource) {
  const url = source.avatarUrl?.trim();
  return url ? url : null;
}

/** Paletă fixă — aceeași persoană = aceeași culoare. */
const PROFILE_AVATAR_PALETTE = [
  { bg: "oklch(0.52 0.14 195)", fg: "oklch(0.99 0 0)" },
  { bg: "oklch(0.55 0.17 280)", fg: "oklch(0.99 0 0)" },
  { bg: "oklch(0.58 0.16 145)", fg: "oklch(0.99 0 0)" },
  { bg: "oklch(0.62 0.17 55)", fg: "oklch(0.18 0.02 55)" },
  { bg: "oklch(0.55 0.19 25)", fg: "oklch(0.99 0 0)" },
  { bg: "oklch(0.5 0.12 250)", fg: "oklch(0.99 0 0)" },
  { bg: "oklch(0.56 0.15 330)", fg: "oklch(0.99 0 0)" },
  { bg: "oklch(0.48 0.11 220)", fg: "oklch(0.99 0 0)" },
] as const;

function profileAvatarColorSeed(source: ProfileAvatarSource) {
  const email = source.email.trim().toLowerCase();
  if (email) {
    return email;
  }
  const prenume = source.prenume?.trim().toLowerCase() ?? "";
  const nume = source.nume?.trim().toLowerCase() ?? "";
  return `${prenume}|${nume}` || "?";
}

function hashString(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/** Fundal + text pentru avatar fără imagine (inițiale). */
export function profileAvatarFallbackStyle(source: ProfileAvatarSource): {
  backgroundColor: string;
  color: string;
} {
  const entry =
    PROFILE_AVATAR_PALETTE[hashString(profileAvatarColorSeed(source)) % PROFILE_AVATAR_PALETTE.length];
  return { backgroundColor: entry.bg, color: entry.fg };
}
