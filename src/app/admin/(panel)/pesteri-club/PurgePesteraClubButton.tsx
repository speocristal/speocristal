"use client";

import { useTransition } from "react";
import { Trash2Icon } from "lucide-react";
import { AdminDeleteConfirmDialog } from "@/app/admin/_components/AdminDeleteConfirmDialog";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { rethrowNavigationErrors } from "@/app/admin/_lib/rethrow-navigation-errors";
import { Button } from "@/components/admin-ui/button";
import { purgePesteraClubEntry } from "./actions";

type PurgePesteraClubButtonProps = {
  id: number;
  label: string;
};

export function PurgePesteraClubButton({ id, label }: PurgePesteraClubButtonProps) {
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();

  const handlePurge = () => {
    const formData = new FormData();
    formData.set("id", String(id));
    startTransition(() => {
      void purgePesteraClubEntry(formData).catch((error: unknown) => {
        rethrowNavigationErrors(error);
        const description =
          error instanceof Error ? error.message : "Nu s-a putut șterge definitiv.";
        toast({ title: "Nu s-a putut șterge", description, variant: "error" });
      });
    });
  };

  return (
    <AdminDeleteConfirmDialog
      title={`Ștergi definitiv „${label}”?`}
      description="Intrarea dispare complet din registru. Acțiunea nu poate fi anulată."
      onConfirm={handlePurge}
      confirmPending={pending}
      trigger={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-destructive"
          disabled={pending}
        />
      }
      triggerChildren={
        <>
          <Trash2Icon />
          {pending ? "Se șterge…" : "Șterge definitiv"}
        </>
      }
    />
  );
}
