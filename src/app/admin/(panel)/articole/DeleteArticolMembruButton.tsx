"use client";

import { useTransition } from "react";
import { Trash2Icon } from "lucide-react";
import { AdminDeleteConfirmDialog } from "@/app/admin/_components/AdminDeleteConfirmDialog";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { rethrowNavigationErrors } from "@/app/admin/_lib/rethrow-navigation-errors";
import { Button } from "@/components/admin-ui/button";
import { deleteArticolMembruEntry } from "./actions";

type DeleteArticolMembruButtonProps = {
  id: number;
  label: string;
  appearance?: "icon" | "full";
};

export function DeleteArticolMembruButton({
  id,
  label,
  appearance = "full",
}: DeleteArticolMembruButtonProps) {
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();

  const handleDelete = () => {
    const formData = new FormData();
    formData.set("id", String(id));
    startTransition(() => {
      void deleteArticolMembruEntry(formData).catch((error: unknown) => {
        rethrowNavigationErrors(error);
        const description =
          error instanceof Error ? error.message : "Nu s-a putut șterge articolul.";
        toast({ title: "Nu s-a putut șterge", description, variant: "error" });
      });
    });
  };

  return (
    <AdminDeleteConfirmDialog
      title={`Ștergi articolul „${label}”?`}
      description="Articolul merge în Istoric șterse. Moderatorii îl pot restaura sau șterge definitiv."
      onConfirm={handleDelete}
      confirmPending={pending}
      trigger={
        appearance === "icon" ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-destructive"
            aria-label={`Șterge ${label}`}
            disabled={pending}
          />
        ) : (
          <Button type="button" variant="outline" disabled={pending} />
        )
      }
      triggerChildren={
        <>
          <Trash2Icon />
          {appearance === "full" ? (pending ? "Se șterge…" : "Șterge") : null}
        </>
      }
    />
  );
}