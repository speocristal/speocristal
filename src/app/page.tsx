import type { Metadata } from "next";
// Import direct (nu din barrel `_homeComponents/index.ts`): barrel-ul trage în graful paginii
// și componente client nefolosite aici (Header/Footer/Gallery → Base UI) în JS-ul inițial.
import { Faq } from "./_homeComponents/Letter";
import { Manifesto } from "./_homeComponents/Manifesto";
import { Sponsors } from "./_homeComponents/Sponsors";
import {
  HomePageEffects,
  LazyNewArticleNotice,
} from "./_homeComponents/HomePageClientDynamics";
import { HomeDeferredSections } from "./_homeComponents/HomeDeferredSections";
import { PublicHomeHero } from "./_components/PublicHomeHero";
import { HomeHeader } from "./_homeComponents/HomeHeader";
import { PublicSiteFooter } from "@/app/_homeComponents/PublicSiteFooter";
import { getHomeFaqForPublic, getHomeSponsorsForPublic } from "@/lib/home-data";
import { CLUB_NAME } from "@/lib/club";
import { getPaginaHero } from "@/lib/pagini-hero-data";
import { getLatestNoutateNotice } from "@/lib/noutati-data";

// Pagină statică (ISR): regenerată o dată pe oră sau imediat la salvare din admin (revalidatePath).
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPaginaHero("acasa");
  return {
    title: {
      absolute: hero.meta_title?.trim() || CLUB_NAME,
    },
    description:
      hero.meta_description?.trim() ||
      `${CLUB_NAME}. Explorăm peșteri, învățăm împreună și descoperim lumea subterană.`,
  };
}

export default async function Home() {
  const [hero, faqItems, sponsors, latestArticle] = await Promise.all([
    getPaginaHero("acasa"),
    getHomeFaqForPublic(),
    getHomeSponsorsForPublic(),
    getLatestNoutateNotice().catch(() => null),
  ]);

  return (
    <div className="w-full overflow-x-clip bg-[#f5f3ed] text-[#282d23]">
      <HomePageEffects />
      <HomeHeader />
      <main id="continut" className="w-full min-w-0 overflow-x-clip">
        <PublicHomeHero hero={hero} />
        <Manifesto />
        <HomeDeferredSections />
        <Sponsors sponsors={sponsors} />
        <Faq items={faqItems} />
      </main>
      <PublicSiteFooter />
      {latestArticle ? <LazyNewArticleNotice article={latestArticle} /> : null}
    </div>
  );
}
