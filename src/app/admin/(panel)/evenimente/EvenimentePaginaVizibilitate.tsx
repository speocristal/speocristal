"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { Button } from "@/components/admin-ui/button";
import { FieldDescription, FieldLabel } from "@/components/admin-ui/field";
import { setEvenimentePaginaPublicaAction } from "./pagina-vizibilitate-actions";

type EvenimentePaginaVizibilitateProps = {
  publica: boolean;
};

export function EvenimentePaginaVizibilitate({ publica }: EvenimentePaginaVizibilitateProps) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const [state, formAction, pending] = useActionState(setEvenimentePaginaPublicaAction, undefined);

  useEffect(() => {
    if (state?.success) {
      router.refresh();
      toast({
        title: state.publica ? "Pagina evenimente activă" : "Pagina evenimente ascunsă",
        description: state.publica
          ? "/evenimente este vizibilă pe site și în meniu."
          : "Vizitatorii nu văd /evenimente; evenimentele rămân în admin.",
        variant: "success",
      });
    }
  }, [state?.success, state?.publica, router, toast]);

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut actualiza", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  return (
    <AdminBentoTile className="gap-4">
      <form
        key={publica ? "vizibila" : "ascunsa"}
        action={formAction}
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <input
            id="evenimente-pagina-publica"
            name="publica"
            type="checkbox"
            value="1"
            defaultChecked={publica}
            className="mt-1 size-4 rounded border-input"
          />
          <div>
            <FieldLabel htmlFor="evenimente-pagina-publica" className="cursor-pointer text-base">
              Afișează pagina /evenimente pe site
            </FieldLabel>
            <FieldDescription>
              {publica
                ? "Meniu, listă și detalii evenimente sunt accesibile public. Poți ascunde pagina înainte de lansare."
                : "Pagina și link-urile din meniu sunt ascunse (404). Evenimentele publicate rămân în admin."}
            </FieldDescription>
          </div>
        </div>
        <Button type="submit" variant="outline" disabled={pending} className="shrink-0">
          {pending ? "Se salvează…" : "Salvează vizibilitatea"}
        </Button>
      </form>
    </AdminBentoTile>
  );
}
