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
