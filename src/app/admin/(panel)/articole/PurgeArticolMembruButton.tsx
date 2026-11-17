"use client";

import { useTransition } from "react";
import { Trash2Icon } from "lucide-react";
import { AdminDeleteConfirmDialog } from "@/app/admin/_components/AdminDeleteConfirmDialog";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { rethrowNavigationErrors } from "@/app/admin/_lib/rethrow-navigation-errors";
import { Button } from "@/components/admin-ui/button";
import { purgeArticolMembruEntry } from "./actions";

type PurgeArticolMembruButtonProps = {
  id: number;
  label: string;
};

export function PurgeArticolMembruButton({ id, label }: PurgeArticolMembruButtonProps) {
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();

  const handlePurge = () => {
    const formData = new FormData();
    formData.set("id", String(id));
    startTransition(() => {
      void purgeArticolMembruEntry(formData).catch((error: unknown) => {
        rethrowNavigationErrors(error);
        const description =
          error instanceof Error ? error.message : "Nu s-a putut șterge definitiv.";
        toast({ title: "Ștergere definitivă eșuată", description, variant: "error" });
      });
    });
  };

  return (
    <AdminDeleteConfirmDialog
      title={`Elimini definitiv „${label}”?`}
      description="Acțiunea nu poate fi anulată. Textul, imaginile și legăturile sunt șterse din baza de date."
      onConfirm={handlePurge}
      confirmPending={pending}
      confirmLabel={pending ? "Se elimină…" : "Elimină definitiv"}
      trigger={
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={pending}
          className="gap-2"
        />
      }
      triggerChildren={
        <>
          <Trash2Icon />
          {pending ? "Se elimină…" : "Elimină definitiv"}
        </>
      }
    />
  );
}