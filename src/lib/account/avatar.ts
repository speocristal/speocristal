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

/** Perechi gradient — aceeași persoană = același fundal (seed din email/nume). */
const PROFILE_AVATAR_GRADIENTS = [
  { from: "oklch(0.42 0.14 195)", to: "oklch(0.62 0.12 215)", fg: "oklch(0.99 0 0)" },
  { from: "oklch(0.48 0.18 280)", to: "oklch(0.65 0.14 305)", fg: "oklch(0.99 0 0)" },
  { from: "oklch(0.45 0.14 145)", to: "oklch(0.62 0.16 165)", fg: "oklch(0.99 0 0)" },
  { from: "oklch(0.55 0.16 55)", to: "oklch(0.72 0.14 75)", fg: "oklch(0.2 0.03 55)" },
  { from: "oklch(0.5 0.19 25)", to: "oklch(0.68 0.15 40)", fg: "oklch(0.99 0 0)" },
  { from: "oklch(0.44 0.13 250)", to: "oklch(0.6 0.11 270)", fg: "oklch(0.99 0 0)" },
  { from: "oklch(0.48 0.16 330)", to: "oklch(0.66 0.13 350)", fg: "oklch(0.99 0 0)" },
  { from: "oklch(0.4 0.12 220)", to: "oklch(0.58 0.1 200)", fg: "oklch(0.99 0 0)" },
  { from: "oklch(0.46 0.15 170)", to: "oklch(0.64 0.13 190)", fg: "oklch(0.99 0 0)" },
  { from: "oklch(0.52 0.17 310)", to: "oklch(0.68 0.12 290)", fg: "oklch(0.99 0 0)" },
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

/** Fundal gradient + text pentru avatar fără imagine (inițiale). */
export function profileAvatarFallbackStyle(source: ProfileAvatarSource): {
  backgroundImage: string;
  color: string;
} {
  const seed = hashString(profileAvatarColorSeed(source));
  const entry =
    PROFILE_AVATAR_GRADIENTS[seed % PROFILE_AVATAR_GRADIENTS.length];
  const angle = 120 + (seed % 121);
  return {
    backgroundImage: `linear-gradient(${angle}deg, ${entry.from} 0%, ${entry.to} 100%)`,
    color: entry.fg,
  };
}
