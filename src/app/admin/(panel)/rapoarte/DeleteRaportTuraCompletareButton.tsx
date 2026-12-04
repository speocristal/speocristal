"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Trash2Icon } from "lucide-react";
import { AdminDeleteConfirmDialog } from "@/app/admin/_components/AdminDeleteConfirmDialog";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { rethrowNavigationErrors } from "@/app/admin/_lib/rethrow-navigation-errors";
import { Button } from "@/components/admin-ui/button";
import { deleteRaportTuraCompletare } from "./completare-actions";

type DeleteRaportTuraCompletareButtonProps = {
  raportId: number;
  revalidatePath: string;
  /** Icon mic lângă completare; implicit buton outline în toolbar. */
  compact?: boolean;
};

export function DeleteRaportTuraCompletareButton({
  raportId,
  revalidatePath,
  compact = false,
}: DeleteRaportTuraCompletareButtonProps) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();

  return (
    <AdminDeleteConfirmDialog
      title="Ștergi completarea ta?"
      description="Textul și imaginile tale dispar din raport. Poți adăuga o completare nouă mai târziu."
      onConfirm={() => {
        startTransition(() => {
          void deleteRaportTuraCompletare(raportId, revalidatePath)
            .then(() => {
              toast({ title: "Completare ștearsă.", variant: "success" });
              router.refresh();
            })
            .catch((error: unknown) => {
              rethrowNavigationErrors(error);
              toast({
                title: "Nu s-a putut șterge",
                description: error instanceof Error ? error.message : "Încearcă din nou.",
                variant: "error",
              });
            });
        });
      }}
      confirmPending={pending}
      trigger={
        <Button
          type="button"
          variant={compact ? "ghost" : "outline"}
          size={compact ? "icon" : "default"}
          className={compact ? "size-8 shrink-0 text-muted-foreground hover:text-destructive" : undefined}
          disabled={pending}
          aria-label="Șterge completarea"
        />
      }
      triggerChildren={
        compact ? (
          <Trash2Icon className="size-4" aria-hidden />
        ) : (
          <>
            <Trash2Icon aria-hidden />
            {pending ? "Se șterge…" : "Șterge completarea"}
          </>
        )
      }
    />
  );
}