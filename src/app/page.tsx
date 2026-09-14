import type { Metadata } from "next";
import {
  About,
  CTA,
  Expeditions,
  Faq,
  Footer,
  Gallery,
  Header,
  Hero,
  Letter,
  Manifesto,
  Stats,
  Testimonials,
  WhyUs,
} from "./_homeComponents";

export const metadata: Metadata = {
  title: {
    absolute: "Club Speologic Cristal",
  },
  description:
    "Cristal. Un club de speologie din Oradea, gândit pentru atenție, sănătate și teren.",
};

export default function Home() {
  return (
    <div className="bg-paper-100 text-ink-900">
      <Header />
      <main id="continut">
        <Hero />
        <Manifesto />
        <About />
        <Expeditions />
        <WhyUs />
        <Gallery />
        <Testimonials />
        <Letter />
        <Stats />
        <Faq />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
