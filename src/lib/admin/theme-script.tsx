/** Script blocking pentru tema admin — doar în layout server (nu în client components). */
export function AdminThemeBlockingScript() {
  return (
    <script
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `(function(){try{var k="admin-theme",t=localStorage.getItem(k)||"system",d=window.matchMedia("(prefers-color-scheme: dark)").matches,r=t==="system"?(d?"dark":"light"):t;document.documentElement.classList.remove("light","dark"),document.documentElement.classList.add(r),document.documentElement.style.colorScheme=r}catch(e){}})();`,
      }}
    />
  );
}
