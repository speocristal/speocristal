import type { Metadata } from "next";
import { Footer, Header } from "../_homeComponents";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Club Speologic Cristal Oradea.",
};

export default function ContactPage() {
  return (
    <div className="min-h-full bg-paper-100 text-ink-900">
      <Header />
      <main id="continut" className="min-h-svh pt-20" />
      <Footer />
    </div>
  );
}
