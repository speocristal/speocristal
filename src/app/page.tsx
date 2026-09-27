import type { Metadata } from "next";
import {
  Faq,
  Gallery,
  Hero,
  HorizontalImage,
  Manifesto,
} from "./_homeComponents";
import { HomeFooter } from "./_homeComponents/HomeFooter";
import { HomeHeader } from "./_homeComponents/HomeHeader";
import { HomeMotion } from "./_homeComponents/HomeMotion";

export const metadata: Metadata = {
  title: {
    absolute: "Club Speologic Cristal",
  },
  description:
    "Clubul Speologic Cristal din Oradea. Explorăm peșteri, învățăm împreună și descoperim lumea subterană.",
};

export default function Home() {
  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#282d23]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut">
        <Hero />
        <Manifesto />
        <HorizontalImage />
        <Gallery />
        <Faq />
      </main>
      <HomeFooter />
    </div>
  );
}
