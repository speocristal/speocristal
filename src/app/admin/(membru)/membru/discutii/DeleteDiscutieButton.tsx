"use client";

import { useTransition } from "react";
import { Trash2Icon } from "lucide-react";
import { AdminDeleteConfirmDialog } from "@/app/admin/_components/AdminDeleteConfirmDialog";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { rethrowNavigationErrors } from "@/app/admin/_lib/rethrow-navigation-errors";
import { Button } from "@/components/admin-ui/button";
import { deleteDiscutieComentariu, deleteDiscutieTema } from "./actions";

export function DeleteDiscutieTemaButton({
  id,
  titlu,
}: {
  id: number;
  titlu: string;
}) {
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();

  return (
    <AdminDeleteConfirmDialog
      title={`Ștergi discuția „${titlu}”?`}
      description="Discuția și toate mesajele sale vor fi șterse definitiv."
      onConfirm={() => {
        startTransition(() => {
          void deleteDiscutieTema(id).catch((error: unknown) => {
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
        <Button type="button" variant="outline" disabled={pending} />
      }
      triggerChildren={
        <>
          <Trash2Icon />
          {pending ? "Se șterge…" : "Șterge discuția"}
        </>
      }
    />
  );
}

export function DeleteDiscutieComentariuButton({
  id,
  temaId,
  onDeleted,
}: {
  id: number;
  temaId: number;
  onDeleted: (id: number) => void;
}) {
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();

  return (
    <AdminDeleteConfirmDialog
      title="Ștergi acest mesaj?"
      description="Mesajul va fi șters definitiv."
      onConfirm={() => {
        startTransition(() => {
          void deleteDiscutieComentariu(id, temaId)
            .then(onDeleted)
            .catch((error: unknown) => {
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
          variant="ghost"
          size="icon-xs"
          className="text-muted-foreground/70 hover:text-destructive"
          aria-label="Șterge mesajul"
          disabled={pending}
        />
      }
      triggerChildren={<Trash2Icon />}
    />
  );
}
