import { ExternalLinkIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { pesteraClubFisaEchipareUrls, pesteraClubHartaUrls } from "@/lib/pesteri-club-fisa";
import {
  pesteraClubHasLocation,
  pesteraClubLocationView,
} from "@/lib/pesteri-club-maps";
import type { PesteraClubEntry } from "@/lib/pesteri-club";
import { PesteraClubFileGallery } from "./PesteraClubFileGallery";

export function PesteraClubMetaSection({ entry }: { entry: PesteraClubEntry }) {
  const fisaUrls = pesteraClubFisaEchipareUrls(entry.fisa_echipare);
  const hartaUrls = pesteraClubHartaUrls(entry.harta);
  const hasFisa = fisaUrls.length > 0;
  const hasHarta = hartaUrls.length > 0;
  const hasLocation = pesteraClubHasLocation(entry);
  const location = pesteraClubLocationView(entry);

  if (!hasFisa && !hasHarta && !hasLocation) {
    return null;
  }

  return (
    <AdminBentoTile className="mb-6 gap-0 p-4 sm:p-6">
      <dl className="space-y-8">
        {hasLocation ? (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Locație
            </dt>
            <dd className="mt-1.5 space-y-3 text-sm">
              {location.lat != null && location.lng != null ? (
                <p className="tabular-nums text-muted-foreground">
                  {location.lat}, {location.lng}
                </p>
              ) : null}
              {location.openUrl ? (
                <a
                  href={location.openUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"
                >
                  Deschide în Google Maps
                  <ExternalLinkIcon className="size-3.5" />
                </a>
              ) : null}
              {location.embedUrl ? (
                <div className="w-full overflow-hidden rounded-md border bg-muted">
                  <iframe
                    title="Previzualizare Google Maps"
                    src={location.embedUrl}
                    className="aspect-[14/3] w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              ) : null}
            </dd>
          </div>
        ) : null}

        {hasHarta ? (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Hartă peșteră
            </dt>
            <dd className="mt-1.5">
              <PesteraClubFileGallery urls={hartaUrls} downloadBasename="harta" />
            </dd>
          </div>
        ) : null}

        {hasFisa ? (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Fișă de echipare
            </dt>
            <dd className="mt-1.5">
              <PesteraClubFileGallery urls={fisaUrls} downloadBasename="fisa-echipare" />
            </dd>
          </div>
        ) : null}
      </dl>
    </AdminBentoTile>
  );
}