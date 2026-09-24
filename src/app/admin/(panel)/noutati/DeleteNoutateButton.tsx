"use client";

import { useTransition } from "react";
import { Trash2Icon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/admin-ui/alert-dialog";
import { Button } from "@/components/admin-ui/button";
import { deleteNoutateEntry } from "./actions";

type DeleteNoutateButtonProps = {
  id: number;
  label: string;
  appearance?: "icon" | "full";
};

export function DeleteNoutateButton({
  id,
  label,
  appearance = "icon",
}: DeleteNoutateButtonProps) {
  const [pending, startTransition] = useTransition();

  const handleDelete = () => {
    const formData = new FormData();
    formData.set("id", String(id));
    startTransition(() => deleteNoutateEntry(formData));
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          appearance === "icon" ? (
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-destructive"
              aria-label={`Șterge ${label}`}
              disabled={pending}
            />
          ) : (
            <Button variant="outline" disabled={pending} />
          )
        }
      >
        <Trash2Icon />
        {appearance === "full" ? (pending ? "Se șterge…" : "Șterge") : null}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Ștergi noutatea „{label}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Noutatea dispare imediat de pe site. Acțiunea nu poate fi anulată.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Renunță</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={handleDelete}>
            Șterge
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
