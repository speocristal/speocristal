/** Rulează în <head> înainte de paint când Supabase întoarce tokeni pe Site URL (/). */
const SUPABASE_HASH_REDIRECT_JS = `(function(){try{var p=location.pathname;if(p==="/admin/auth/confirm"||p.indexOf("/admin/auth/callback")===0)return;var h=location.hash;if(!h||h.charAt(0)!=="#")return;var q=h.slice(1),params=new URLSearchParams(q);if(!params.get("access_token"))return;var u=new URL("/admin/auth/confirm",location.origin);var s=new URLSearchParams(location.search);s.forEach(function(v,k){u.searchParams.set(k,v)});var t=params.get("type");if(t&&!u.searchParams.has("type"))u.searchParams.set("type",t);u.hash=q;location.replace(u.toString())}catch(e){}})();`;

export function SupabaseAuthHashRedirectScript() {
  return (
    <template
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `<script>${SUPABASE_HASH_REDIRECT_JS}</script>`,
      }}
    />
  );
}
