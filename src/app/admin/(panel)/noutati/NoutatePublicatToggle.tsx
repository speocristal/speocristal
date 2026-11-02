"use client";

import { useRouter } from "next/navigation";
import { AdminPublicatConfirmSwitch } from "@/app/admin/_components/AdminPublicatConfirmSwitch";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { setNoutatePublicat } from "./actions";

type NoutatePublicatToggleProps = {
  id: number;
  titlu: string;
  publicat: boolean;
  compact?: boolean;
};

export function NoutatePublicatToggle({
  id,
  titlu,
  publicat,
  compact = false,
}: NoutatePublicatToggleProps) {
  const router = useRouter();
  const { toast } = useAdminToast();

  return (
    <AdminPublicatConfirmSwitch
      checked={publicat}
      label={titlu}
      entityLabel="noutate"
      publicPathLabel="/noutati"
      compact={compact}
      showStatusLabel={!compact}
      onConfirm={(next) => setNoutatePublicat(id, next)}
      onSuccess={(next) => {
        router.refresh();
        toast({
          title: next ? "Noutate publicată" : "Noutate ascunsă",
          description: next
            ? `„${titlu}” apare pe /noutati.`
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
