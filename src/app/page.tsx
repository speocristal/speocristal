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
import { getPaginaHero } from "@/lib/pagini-hero-data";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPaginaHero("acasa");
  return {
    title: {
      absolute: hero.meta_title?.trim() || "Club Speologic Cristal",
    },
    description:
      hero.meta_description?.trim() ||
      "Clubul Speologic Cristal din Oradea. Explorăm peșteri, învățăm împreună și descoperim lumea subterană.",
  };
}

export default async function Home() {
  const hero = await getPaginaHero("acasa");

  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#282d23]">
      <HomeMotion homePage />
      <HomeHeader />
      <main id="continut">
        <PublicHomeHero hero={hero} />
        <Manifesto />
        <HorizontalImage />
        <Gallery />
        <Sponsors />
        <Faq />
      </main>
      <HomeFooter />
    </div>
  );
}
