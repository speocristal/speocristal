"use client";

import { useTransition } from "react";
import { Trash2Icon } from "lucide-react";
import { AdminDeleteConfirmDialog } from "@/app/admin/_components/AdminDeleteConfirmDialog";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { rethrowNavigationErrors } from "@/app/admin/_lib/rethrow-navigation-errors";
import { Button } from "@/components/admin-ui/button";
import { deleteAvizCavitate } from "./actions";

type DeleteAvizButtonProps = {
  id: number;
  an: number;
  label: string;
};

export function DeleteAvizButton({ id, an, label }: DeleteAvizButtonProps) {
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();

  const handleDelete = () => {
    const formData = new FormData();
    formData.set("id", String(id));
    formData.set("an", String(an));
    startTransition(() => {
      void deleteAvizCavitate(formData).catch((error: unknown) => {
        rethrowNavigationErrors(error);
        const description =
          error instanceof Error ? error.message : "Nu s-a putut șterge intrarea.";
        toast({ title: "Nu s-a putut șterge", description, variant: "error" });
      });
    });
  };

  return (
    <AdminDeleteConfirmDialog
      title={`Ștergi avizul pentru „${label}”?`}
      onConfirm={handleDelete}
      confirmPending={pending}
      trigger={
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-destructive"
          aria-label={`Șterge ${label}`}
          disabled={pending}
        />
      }
      triggerChildren={<Trash2Icon />}
    />
  );
}