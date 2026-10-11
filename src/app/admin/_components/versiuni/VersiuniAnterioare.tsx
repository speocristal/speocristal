import { HistoryIcon } from "lucide-react";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import {
  formatVersiuneDate,
  getVersiuniAnterioare,
  type EntitateContinut,
} from "@/lib/versiuni-continut";
import { RestoreVersiuneButton } from "./RestoreVersiuneButton";

type VersiuniAnterioareProps = {
  entitate: EntitateContinut;
  entitateId: number;
};

export async function VersiuniAnterioare({ entitate, entitateId }: VersiuniAnterioareProps) {
  const versiuni = await getVersiuniAnterioare(entitate, entitateId);

  return (
    <AdminFormPanel>
      <div>
        <h2 className="flex items-center gap-2 text-sm font-medium">
          <HistoryIcon className="size-4 text-muted-foreground" aria-hidden />
          Versiuni anterioare
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          {versiuni.length > 0
            ? "Ultimele două variante, de dinainte de modificare. Pozele revin dacă fișierele sunt încă în stocare."
            : "După prima modificare apare aici varianta de dinainte. Se păstrează ultimele două."}
        </p>
      </div>
      {versiuni.length > 0 ? (
        <ul className="divide-y divide-border">
          {versiuni.map((versiune, index) => {
            const data = formatVersiuneDate(versiune.creatLa);
            const eticheta =
              index === 0 ? "Înainte de ultima salvare" : "Mai veche (a doua din istoric)";
            return (
              <li
                key={versiune.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {eticheta}
                  </p>
                  <p className="truncate font-medium">{versiune.titlu}</p>
                  {versiune.rezumat ? (
                    <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                      {versiune.rezumat}
                    </p>
                  ) : null}
                  <p className="mt-1 text-sm text-muted-foreground">
                    {data}
                    {versiune.creatDeEmail ? ` · ${versiune.creatDeEmail}` : null}
                  </p>
                </div>
                <RestoreVersiuneButton
                  versiuneId={versiune.id}
                  title={`Restaurezi varianta din ${data}?`}
                  description="Conținutul de pe site și formularul revin la această variantă. Versiunea curentă rămâne salvată în istoric."
                />
              </li>
            );
          })}
        </ul>
      ) : null}
    </AdminFormPanel>
  );
}
