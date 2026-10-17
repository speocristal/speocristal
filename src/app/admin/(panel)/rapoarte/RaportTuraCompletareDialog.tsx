"use client";

import { useState } from "react";
import { MessageSquarePlusIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/admin-ui/dialog";
import { RaportTuraCompletareForm } from "./RaportTuraCompletareForm";

type RaportTuraCompletareDialogProps = {
  raportId: number;
  defaultValue?: string;
  defaultGalerie?: string[];
  formKey: string;
  revalidatePath: string;
  hasUserCompletare?: boolean;
};

export function RaportTuraCompletareDialog({
  raportId,
  defaultValue = "",
  defaultGalerie = [],
  formKey,
  revalidatePath,
  hasUserCompletare = false,
}: RaportTuraCompletareDialogProps) {
  const [open, setOpen] = useState(false);
  const hasExisting = hasUserCompletare;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button type="button" variant="outline">
            <MessageSquarePlusIcon />
            {hasExisting ? "Actualizează completarea" : "Completare"}
          </Button>
        }
      />
      <DialogContent className="fixed inset-0 z-50 flex h-[100dvh] w-full max-w-none translate-none flex-col gap-0 overflow-hidden rounded-none p-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-[min(90vh,52rem)] sm:max-w-4xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl">
        <DialogHeader className="shrink-0 gap-2 border-b border-border/60 px-4 py-4 pr-12">
          <DialogTitle>{hasExisting ? "Actualizează completarea" : "Adaugă completare"}</DialogTitle>
          <DialogDescription>
            Nu ești întocmitul acestui raport — textul și imaginile apar la completarea ta (cu numele
            tău), separat de galeria raportului.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <RaportTuraCompletareForm
            raportId={raportId}
            defaultValue={defaultValue}
            defaultGalerie={defaultGalerie}
            formKey={formKey}
            revalidatePath={revalidatePath}
            hasUserCompletare={hasUserCompletare}
            onSaved={() => setOpen(false)}
            layout="dialog"
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
