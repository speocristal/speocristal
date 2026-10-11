import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import {
  formatVersiuneDate,
  getVersiuniSterse,
  type EntitateContinut,
} from "@/lib/versiuni-continut";
import { RestoreVersiuneButton } from "./RestoreVersiuneButton";

type VersiuniSterseProps = {
  entitate: EntitateContinut;
};

export async function VersiuniSterse({ entitate }: VersiuniSterseProps) {
  const versiuni = await getVersiuniSterse(entitate);
  if (versiuni.length === 0) {
    return null;
  }

  const substantiv = entitate === "noutate" ? "noutăți" : "peșteri";

  return (
    <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
      <div className="border-b border-border px-5 py-4">
        <h2 className="text-sm font-medium">Șterse recent</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Ultima variantă a {substantiv} șterse. Restaurarea le pune înapoi pe site.
        </p>
      </div>
      <ul>
        {versiuni.map((versiune) => {
          const data = formatVersiuneDate(versiune.creatLa);
          return (
            <li
              key={versiune.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3 last:border-b-0"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{versiune.titlu}</p>
                <p className="text-sm text-muted-foreground">
                  Ștearsă {data}
                  {versiune.creatDeEmail ? ` · ${versiune.creatDeEmail}` : null}
                </p>
              </div>
              <RestoreVersiuneButton
                versiuneId={versiune.id}
                title={`Restaurezi „${versiune.titlu}”?`}
                description={`Intrarea revine pe site cu conținutul din ${data}.`}
              />
            </li>
          );
        })}
      </ul>
    </AdminBentoTile>
  );
}
