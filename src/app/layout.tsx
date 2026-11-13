import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { ClubSocialProvider } from "@/app/_components/ClubSocialProvider";
import { SupabaseAuthHashRedirect } from "@/app/_components/SupabaseAuthHashRedirect";
import { SupabaseAuthHashRedirectScript } from "@/lib/supabase/auth-hash-redirect-script";
import { SiteNavProvider } from "@/app/_components/SiteNavProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import { contactWhatsAppForProvider, getContactPublicInfo } from "@/lib/contact-data";
import { getEvenimentePaginaPublica } from "@/lib/pagini-hero-data";
import { CLUB_NAME } from "@/lib/club";
import { DEFAULT_WHATSAPP_MESAJ } from "@/lib/whatsapp";
import { AdminThemeBlockingScript } from "@/lib/admin/theme-script";
import "./globals.css";

/**
 * Folosit doar pentru accente italic 400 (hero, „Fii parte din ea”, „Protejăm”, titlu lightbox).
 * Doar italic + preload: fișierele se cer din HTML, în paralel cu CSS-ul, nu după el
 * (altfel formează lanțul HTML → CSS → font).
 */
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
  weight: "400",
  style: "italic",
  display: "swap",
  preload: true,
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: {
    default: CLUB_NAME,
    template: `%s | ${CLUB_NAME}`,
  },
  description:
    "Club de speologie din Oradea. Un spațiu mai atent pentru peșterile Munților Apuseni — expediții, cartografie și teren.",
  keywords: [
    "speologie",
    "peșteri",
    "Apuseni",
    "Oradea",
    "Cristal",
    "expediții",
    "outdoor",
  ],
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  let whatsappTelefon = "";
  let whatsappMesaj = DEFAULT_WHATSAPP_MESAJ;
  let evenimenteVisible = true;
  try {
    const [contact, evenimentePublica] = await Promise.all([
      getContactPublicInfo(),
      getEvenimentePaginaPublica(),
    ]);
    ({ whatsappTelefon, whatsappMesaj } = contactWhatsAppForProvider(contact));
    evenimenteVisible = evenimentePublica;
  } catch {
    // Supabase neconfigurat — fallback static
  }

  return (
    <html
      lang="ro"
      // Tema admin: script în <head> (doar rute /admin), înainte de hidratare.
      suppressHydrationWarning
      className={`${fraunces.variable} ${manrope.variable} h-full antialiased`}
    >
      <head>
        <SupabaseAuthHashRedirectScript />
        <AdminThemeBlockingScript />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <SupabaseAuthHashRedirect />
        <ClubSocialProvider whatsappTelefon={whatsappTelefon} whatsappMesaj={whatsappMesaj}>
          <SiteNavProvider evenimenteVisible={evenimenteVisible}>
            <SmoothScroll>{children}</SmoothScroll>
          </SiteNavProvider>
        </ClubSocialProvider>
      </body>
    </html>
  );
}
