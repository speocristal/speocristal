"use client";

import { useRouter } from "next/navigation";
import { AdminPublicatConfirmSwitch } from "@/app/admin/_components/AdminPublicatConfirmSwitch";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { FieldDescription, FieldLabel } from "@/components/admin-ui/field";
import { setEvenimentePaginaPublica } from "./pagina-vizibilitate-actions";

type EvenimentePaginaVizibilitateProps = {
  publica: boolean;
};

export function EvenimentePaginaVizibilitate({ publica }: EvenimentePaginaVizibilitateProps) {
  const router = useRouter();
  const { toast } = useAdminToast();

  return (
    <AdminBentoTile className="gap-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <AdminPublicatConfirmSwitch
            checked={publica}
            label="Pagina /evenimente"
            showStatusLabel={false}
            dialog={{
              publishTitle: "Afișezi pagina /evenimente?",
              hideTitle: "Ascunzi pagina /evenimente?",
              publishDescription:
                "Meniu, listă și detalii evenimente devin accesibile public pe site.",
              hideDescription:
                "Pagina și link-urile din meniu sunt ascunse (404). Evenimentele publicate rămân în admin.",
              confirmPublish: "Afișează",
              confirmHide: "Ascunde",
              statusOn: "Vizibilă",
              statusOff: "Ascunsă",
            }}
            onConfirm={setEvenimentePaginaPublica}
            onSuccess={(next) => {
              router.refresh();
              toast({
                title: next ? "Pagina evenimente activă" : "Pagina evenimente ascunsă",
                description: next
                  ? "/evenimente este vizibilă pe site și în meniu."
                  : "Vizitatorii nu văd /evenimente; evenimentele rămân în admin.",
                variant: "success",
              });
            }}
            onError={(message) => {
              toast({ title: "Nu s-a putut actualiza", description: message, variant: "error" });
            }}
          />
          <div>
            <FieldLabel className="text-base">Afișează pagina /evenimente pe site</FieldLabel>
            <FieldDescription>
              {publica
                ? "Meniu, listă și detalii evenimente sunt accesibile public. Poți ascunde pagina înainte de lansare."
                : "Pagina și link-urile din meniu sunt ascunse (404). Evenimentele publicate rămân în admin."}
            </FieldDescription>
          </div>
        </div>
      </div>
    </AdminBentoTile>
  );
}
