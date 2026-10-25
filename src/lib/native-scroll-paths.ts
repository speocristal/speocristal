/** Rute unde scroll nativ e mai fluid (liste lungi, infinite scroll) — fără Lenis. */
export function prefersNativeScroll(pathname: string) {
  if (pathname.startsWith("/admin")) return true;
  if (pathname === "/") return true;
  if (pathname === "/noutati" || pathname.startsWith("/noutati/")) return true;
  if (pathname === "/pesteri" || pathname.startsWith("/pesteri/")) return true;
  return false;
}
