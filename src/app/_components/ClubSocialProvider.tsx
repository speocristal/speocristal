"use client";

import { createContext, useContext, type ReactNode } from "react";
import { CLUB_SOCIAL } from "@/app/_homeComponents/social-links";
import { buildWhatsAppHref, DEFAULT_WHATSAPP_MESAJ } from "@/lib/whatsapp";

type ClubSocialValue = {
  facebookHref: string;
  instagramHref: string;
  whatsappHref: string;
};

const fallbackWhatsApp = buildWhatsAppHref("", DEFAULT_WHATSAPP_MESAJ);

const ClubSocialContext = createContext<ClubSocialValue>({
  facebookHref: CLUB_SOCIAL.facebook,
  instagramHref: CLUB_SOCIAL.instagram,
  whatsappHref: fallbackWhatsApp,
});

export function ClubSocialProvider({
  whatsappHref,
  children,
}: {
  whatsappHref: string;
  children: ReactNode;
}) {
  return (
    <ClubSocialContext.Provider
      value={{
        facebookHref: CLUB_SOCIAL.facebook,
        instagramHref: CLUB_SOCIAL.instagram,
        whatsappHref: whatsappHref || fallbackWhatsApp,
      }}
    >
      {children}
    </ClubSocialContext.Provider>
  );
}

export function useClubSocial() {
  return useContext(ClubSocialContext);
}
