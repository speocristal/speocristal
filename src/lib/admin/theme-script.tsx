/** Rulează înainte de paint pe rute /admin — evită flash la temă. */
const ADMIN_THEME_BLOCKING_JS = `(function(){try{var p=location.pathname;if(p.indexOf("/admin")!==0)return;var k="admin-theme",t=localStorage.getItem(k)||"system",d=window.matchMedia("(prefers-color-scheme: dark)").matches,r=t==="system"?(d?"dark":"light"):t;document.documentElement.classList.remove("light","dark"),document.documentElement.classList.add(r),document.documentElement.style.colorScheme=r}catch(e){}})();`;

/**
 * React 19 / Next: <script> în copaci re-renderizați pe client dă eroare —
 * folosim <template> (script injectat la SSR, fără hidratare pe client).
 */
export function AdminThemeBlockingScript() {
  return (
    <template
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `<script>${ADMIN_THEME_BLOCKING_JS}</script>`,
      }}
    />
  );
}
