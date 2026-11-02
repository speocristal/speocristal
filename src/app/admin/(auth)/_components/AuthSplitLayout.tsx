import Image from "next/image";
import authHero from "@/assets/imgs/auth-hero.webp";
import { getClubAge } from "@/lib/club";

function AuthHeroPanel({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="absolute inset-0">
        <Image
          src={authHero}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[#10180f]/90 via-[#10180f]/35 to-[#10180f]/15"
        />
        <div className="absolute inset-0 bg-[#293328]/20 mix-blend-multiply" aria-hidden />
      </div>
      <div className="absolute inset-x-0 bottom-0 z-10 p-8 text-white sm:p-10 lg:p-12">
        <p className="text-xs font-bold uppercase tracking-[.22em] text-white/75">
          Clubul de Speologie Cristal Oradea
        </p>
        <p className="mt-3 hidden max-w-[14ch] text-3xl font-semibold leading-[1.02] tracking-[-.055em] sm:block sm:mt-4 sm:text-4xl lg:text-[2.65rem]">
          Spațiul membrilor, sub aceeași echipă.
        </p>
      </div>
    </div>
  );
}

function AuthMemberIntro({ compact }: { compact?: boolean }) {
  const clubAge = getClubAge();

  if (compact) {
    return (
      <div className="mx-auto mb-8 max-w-md text-center xl:hidden">
        <p className="text-xs font-bold uppercase tracking-[.23em] text-[#777f57] dark:text-[#a3aa76]">
          Spațiu membri
        </p>
        <p className="mt-3 text-pretty text-sm leading-relaxed text-[#5a6154] dark:text-muted-foreground">
          Rapoarte, arhive și profil — pentru membrii clubului, nu pentru vizitatori.
        </p>
      </div>
    );
  }

  return (
    <aside className="hidden max-w-md xl:block">
      <p className="text-xs font-bold uppercase tracking-[.23em] text-[#777f57] dark:text-[#a3aa76]">
        Spațiu membri
      </p>
      <h2 className="mt-6 max-w-[11ch] text-[clamp(2rem,2.6vw,2.65rem)] font-semibold leading-[1.02] tracking-[-.055em] text-[#282d23] dark:text-foreground">
        Rapoarte, arhive, echipă
        <span className="text-[#a3aa76]">.</span>
      </h2>
      <p className="mt-6 max-w-sm text-base leading-8 text-[#5a6154] dark:text-muted-foreground">
        Documentezi ieșirile, vezi rapoartele colegilor și îți actualizezi profilul. Conturile se deschid
        doar prin invitație.
      </p>
      <div className="mt-10 flex items-center gap-4 text-xs font-semibold uppercase tracking-[.2em] text-[#68734e] dark:text-muted-foreground">
        <span>
          {clubAge} ani de club · Oradea
        </span>
        <span className="h-px w-10 shrink-0 bg-current opacity-35" aria-hidden />
      </div>
    </aside>
  );
}

export function AuthSplitLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col lg:grid lg:grid-cols-2">
      <AuthHeroPanel className="relative h-44 shrink-0 overflow-hidden sm:h-52 lg:sticky lg:top-0 lg:h-svh lg:min-h-svh" />

      <div className="relative isolate flex flex-1 flex-col overflow-hidden bg-[#f5f3ed] text-[#282d23] dark:bg-background dark:text-foreground">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-[#10180f]/10 to-transparent lg:block dark:from-black/40"
        />

        <div className="relative flex flex-1 flex-col justify-center px-4 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-16 xl:px-16">
          <div className="mx-auto grid w-full max-w-[920px] gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,400px)] xl:items-center xl:gap-16">
            <AuthMemberIntro />
            <div className="mx-auto w-full max-w-[420px] xl:mx-0 xl:max-w-none">
              <AuthMemberIntro compact />
              <div className="[&_[data-slot=card]]:rounded-2xl [&_[data-slot=card]]:border-[#d1c9c3]/90 [&_[data-slot=card]]:bg-white [&_[data-slot=card]]:shadow-[0_10px_30px_-18px_rgb(24_25_15_/_0.14)] dark:[&_[data-slot=card]]:border-border/60 dark:[&_[data-slot=card]]:bg-card dark:[&_[data-slot=card]]:shadow-black/40">
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
