import { CLUB_SOCIAL } from "@/app/_homeComponents/social-links";
import { HomeFooter } from "@/app/_homeComponents/HomeFooter";
import { getContactPublicInfo } from "@/lib/contact-data";
import { getEvenimentePaginaPublica } from "@/lib/pagini-hero-data";
import { buildSiteFooterNav } from "@/lib/site-nav";
import { buildWhatsAppHref, DEFAULT_WHATSAPP_MESAJ } from "@/lib/whatsapp";

/** Subsol public — date din server, fără JS client suplimentar. */
export async function PublicSiteFooter() {
  const [contact, evenimenteVisible] = await Promise.all([
    getContactPublicInfo().catch(() => null),
    getEvenimentePaginaPublica().catch(() => true),
  ]);

  const whatsappHref =
    contact?.whatsappHref ?? buildWhatsAppHref("", DEFAULT_WHATSAPP_MESAJ);

  return (
    <HomeFooter
      footerNav={buildSiteFooterNav({ evenimenteVisible })}
      facebookHref={CLUB_SOCIAL.facebook}
      instagramHref={CLUB_SOCIAL.instagram}
      whatsappHref={whatsappHref}
    />
  );
}
