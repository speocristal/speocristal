"use client";

import { useRouter } from "next/navigation";
import { AdminPublicatConfirmSwitch } from "@/app/admin/_components/AdminPublicatConfirmSwitch";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { setEvenimentPublicat } from "./actions";

type EvenimentPublicatToggleProps = {
  id: number;
  titlu: string;
  publicat: boolean;
};

export function EvenimentPublicatToggle({ id, titlu, publicat }: EvenimentPublicatToggleProps) {
  const router = useRouter();
  const { toast } = useAdminToast();

  return (
    <AdminPublicatConfirmSwitch
      checked={publicat}
      label={titlu}
      entityLabel="eveniment"
      publicPathLabel="/evenimente"
      showStatusLabel={false}
      onConfirm={(next) => setEvenimentPublicat(id, next)}
      onSuccess={(next) => {
        router.refresh();
        toast({
          title: next ? "Eveniment publicat" : "Eveniment ascuns",
          description: next
            ? `„${titlu}” apare în calendarul public.`
            : `„${titlu}” rămâne doar în admin.`,
          variant: "success",
        });
      }}
      onError={(message) => {
        toast({ title: "Nu s-a putut actualiza", description: message, variant: "error" });
      }}
    />
  );
}
