import type { Metadata } from "next";
import {
  Faq,
  Footer,
  Gallery,
  Header,
  Hero,
  HorizontalImage,
  Manifesto,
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
        <HorizontalImage />
        <WhyUs />
        <Gallery />
        <Testimonials />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
