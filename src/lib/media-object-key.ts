const OBJECT_KEY_RE = /^[a-z0-9][a-z0-9/._-]*[a-z0-9]$|^[a-z0-9]+$/i;

export function assertValidObjectKey(key: string) {
  const normalized = key.replace(/^\/+/, "").replace(/\/+/g, "/");
  if (
    !normalized ||
    normalized.length > 512 ||
    normalized.includes("..") ||
    !OBJECT_KEY_RE.test(normalized)
  ) {
    throw new Error("Cheie fișier invalidă.");
  }
  return normalized;
}
