"use client";

import { useRouter } from "next/navigation";
import { AdminPublicatConfirmSwitch } from "@/app/admin/_components/AdminPublicatConfirmSwitch";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { setPesteraPublicat } from "./actions";

type PesteraPublicatToggleProps = {
  id: number;
  titlu: string;
  publicat: boolean;
};

export function PesteraPublicatToggle({ id, titlu, publicat }: PesteraPublicatToggleProps) {
  const router = useRouter();
  const { toast } = useAdminToast();

  return (
    <AdminPublicatConfirmSwitch
      checked={publicat}
      label={titlu}
      entityLabel="peșteră"
      publicPathLabel="/pesteri"
      showStatusLabel={false}
      onConfirm={(next) => setPesteraPublicat(id, next)}
      onSuccess={(next) => {
        router.refresh();
        toast({
          title: next ? "Peșteră publicată" : "Peșteră ascunsă",
          description: next
            ? `„${titlu}” apare pe /pesteri.`
            : `„${titlu}” rămâne doar în admin (draft).`,
          variant: "success",
        });
      }}
      onError={(message) => {
        toast({ title: "Nu s-a putut actualiza", description: message, variant: "error" });
      }}
    />
  );
}
