import {
  Aperture,
  ArrowUpRight,
  Compass,
  Mountain,
  Orbit,
  Waves,
  Waypoints,
} from "lucide-react";

// Branduri și destinații demonstrative, de înlocuit cu sponsorii confirmați.
const sponsors = [
  { name: "NORDURA", icon: Mountain, href: "https://example.com/?partner=nordura" },
  { name: "cavora", icon: Orbit, href: "https://example.com/?partner=cavora" },
  { name: "LUMA", icon: Aperture, href: "https://example.com/?partner=luma" },
  { name: "ALTERRA", icon: Compass, href: "https://example.com/?partner=alterra" },
  { name: "RIVORA", icon: Waves, href: "https://example.com/?partner=rivora" },
  { name: "PUNCT", icon: Waypoints, href: "https://example.com/?partner=punct" },
] as const;

export function Sponsors() {
  return (
    <section id="sponsori" className="scroll-mt-24 bg-[#293328] text-white" aria-labelledby="sponsori-heading">
      <div data-home-reveal className="mx-auto flex max-w-7xl flex-col gap-8 px-5 pb-14 pt-24 sm:px-8 sm:pb-20 sm:pt-32 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:px-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#dce1b0]">04 / Sponsori</p>
          <h2 id="sponsori-heading" className="mt-5 max-w-[13ch] text-5xl font-semibold leading-[.96] tracking-[-.075em] sm:text-7xl">Împreună mergem mai departe<span className="text-[#dce1b0]">.</span></h2>
        </div>
        <p className="max-w-sm text-base leading-7 text-white/70 sm:text-lg">Partenerii au locul lor în povestea explorărilor noastre. Mai jos este o propunere de prezentare a logo-urilor.</p>
      </div>

      <ul className="grid grid-cols-2 border-l border-t border-white/15 md:grid-cols-3 xl:grid-cols-6" aria-label="Exemple de logo-uri de sponsori">
        {sponsors.map(({ name, icon: Icon, href }) => (
          <li key={name} data-home-reveal className="min-w-0 border-b border-r border-white/15">
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} — deschide linkul demonstrativ într-o filă nouă`} className="group relative flex min-h-44 flex-col items-center justify-center gap-4 px-4 py-8 text-center transition-colors duration-300 hover:bg-[#dce1b0] hover:text-[#293328] focus-visible:bg-[#dce1b0] focus-visible:text-[#293328] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white sm:min-h-52">
              <Icon aria-hidden className="size-10 text-[#dce1b0] transition-colors duration-300 group-hover:text-[#293328] group-focus-visible:text-[#293328]" strokeWidth={1.4} />
              <span className="text-xl font-extrabold tracking-[-.075em] sm:text-2xl">{name}</span>
              <ArrowUpRight aria-hidden className="absolute right-4 top-4 size-4 opacity-50 transition-[opacity,transform] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
            </a>
          </li>
        ))}
      </ul>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#dce1b0]">Parteneriate</p><p className="mt-2 text-base text-white/80">Vrei să susții activitatea clubului?</p></div>
        <a href="mailto:contact@speocristal.ro?subject=Parteneriat%20-%20Club%20Speologic%20Cristal" className="inline-flex min-h-12 w-fit items-center gap-5 rounded-full bg-[#dce1b0] px-6 text-sm font-bold text-[#293328] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Hai să vorbim <ArrowUpRight aria-hidden className="size-4" /></a>
      </div>
      <p className="mx-auto max-w-7xl px-5 pb-8 text-xs text-white/45 sm:px-8 lg:px-10">Logo-urile și linkurile de mai sus sunt demonstrative și vor fi înlocuite cu cele ale sponsorilor confirmați.</p>
    </section>
  );
}
