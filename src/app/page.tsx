import type { Metadata } from "next";
import {
  Faq,
  Gallery,
  HorizontalImage,
  Manifesto,
  Sponsors,
} from "./_homeComponents";
import { PublicHomeHero } from "./_components/PublicHomeHero";
import { HomeFooter } from "./_homeComponents/HomeFooter";
import { HomeHeader } from "./_homeComponents/HomeHeader";
import { HomeMotion } from "./_homeComponents/HomeMotion";
import { getHomeFaqForPublic, getHomeSponsorsForPublic } from "@/lib/home-data";
import { CLUB_NAME } from "@/lib/club";
import { getPaginaHero } from "@/lib/pagini-hero-data";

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
  const [hero, faqItems, sponsors] = await Promise.all([
    getPaginaHero("acasa"),
    getHomeFaqForPublic(),
    getHomeSponsorsForPublic(),
  ]);

  return (
    <div className="w-full overflow-x-clip bg-[#f5f3ed] text-[#282d23]">
      <HomeMotion homePage />
      <HomeHeader />
      <main id="continut" className="w-full min-w-0 overflow-x-clip">
        <PublicHomeHero hero={hero} />
        <Manifesto />
        <HorizontalImage />
        <Gallery />
        <Sponsors sponsors={sponsors} />
        <Faq items={faqItems} />
      </main>
      <HomeFooter />
    </div>
  );
}
