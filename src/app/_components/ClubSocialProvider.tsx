"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { CLUB_SOCIAL } from "@/app/_homeComponents/social-links";
import { buildWhatsAppHref, DEFAULT_WHATSAPP_MESAJ } from "@/lib/whatsapp";

type ClubSocialValue = {
  facebookHref: string;
  instagramHref: string;
  whatsappHref: string;
};

const ClubSocialContext = createContext<ClubSocialValue>({
  facebookHref: CLUB_SOCIAL.facebook,
  instagramHref: CLUB_SOCIAL.instagram,
  whatsappHref: buildWhatsAppHref("", DEFAULT_WHATSAPP_MESAJ),
});

export function ClubSocialProvider({
  whatsappTelefon,
  whatsappMesaj,
  children,
}: {
  whatsappTelefon: string;
  whatsappMesaj: string;
  children: ReactNode;
}) {
  const whatsappHref = useMemo(
    () => buildWhatsAppHref(whatsappTelefon, whatsappMesaj),
    [whatsappTelefon, whatsappMesaj],
  );

  return (
    <ClubSocialContext.Provider
      value={{
        facebookHref: CLUB_SOCIAL.facebook,
        instagramHref: CLUB_SOCIAL.instagram,
        whatsappHref,
      }}
    >
      {children}
    </ClubSocialContext.Provider>
  );
}

export function useClubSocial() {
  return useContext(ClubSocialContext);
}
