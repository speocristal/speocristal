"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  buildSiteFooterNav,
  buildSiteMainNav,
  SITE_FOOTER_NAV,
  SITE_MAIN_NAV,
  type SiteNavLink,
} from "@/lib/site-nav";

type SiteNavValue = {
  mainNav: readonly { href: string; label: string }[];
  footerNav: readonly SiteNavLink[];
};

const SiteNavContext = createContext<SiteNavValue>({
  mainNav: SITE_MAIN_NAV,
  footerNav: SITE_FOOTER_NAV,
});

export function SiteNavProvider({
  evenimenteVisible,
  children,
}: {
  evenimenteVisible: boolean;
  children: ReactNode;
}) {
  return (
    <SiteNavContext.Provider
      value={{
        mainNav: buildSiteMainNav({ evenimenteVisible }),
        footerNav: buildSiteFooterNav({ evenimenteVisible }),
      }}
    >
      {children}
    </SiteNavContext.Provider>
  );
}

export function useSiteNav() {
  return useContext(SiteNavContext);
}
