"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircleIcon, PencilIcon } from "lucide-react";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { Button } from "@/components/admin-ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/admin-ui/dialog";
import { Input } from "@/components/admin-ui/input";
import { Textarea } from "@/components/admin-ui/textarea";
import { DISCUTII_LIMITS, type DiscutieComentariu } from "@/lib/discutii";
import { editDiscutieComentariu, editDiscutieTema } from "./actions";

const fullScreenMobileDialogClassName =
  "top-0! left-0! flex h-dvh! w-screen! max-w-none! translate-x-0! translate-y-0! flex-col overflow-hidden rounded-none! border-0! p-4 ring-0! shadow-none! sm:top-1/2! sm:left-1/2! sm:h-auto! sm:max-h-[calc(100dvh-2rem)]! sm:w-full! sm:max-w-lg! sm:-translate-x-1/2! sm:-translate-y-1/2! sm:rounded-xl! sm:ring-1!";

export function EditDiscutieTemaButton({
  id,
  titlu,
  descriere,
}: {
  id: number;
  titlu: string;
  descriere: string;
}) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button type="button" variant="outline">
            <PencilIcon />
            Editează
          </Button>
        }
      />
      <DialogContent className={fullScreenMobileDialogClassName}>
        <DialogHeader className="shrink-0">
          <DialogTitle>Editează discuția</DialogTitle>
          <DialogDescription>Poți modifica titlul și mesajul de deschidere.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            startTransition(() => {
              void editDiscutieTema(id, {
                titlu: String(formData.get("titlu") ?? ""),
                descriere: String(formData.get("descriere") ?? ""),
              })
                .then(() => {
                  setOpen(false);
                  router.refresh();
                })
                .catch((error: unknown) => {
                  toast({
                    title: "Nu s-a putut edita",
                    description: error instanceof Error ? error.message : "Încearcă din nou.",
                    variant: "error",
                  });
                });
            });
          }}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain pb-4 pr-1">
            <div className="space-y-1.5">
              <label htmlFor={`edit-tema-titlu-${id}`} className="text-sm font-medium">
                Titlu
              </label>
              <Input
                id={`edit-tema-titlu-${id}`}
                name="titlu"
                defaultValue={titlu}
                maxLength={DISCUTII_LIMITS.titlu}
                required
                disabled={pending}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor={`edit-tema-descriere-${id}`} className="text-sm font-medium">
                Mesaj de deschidere
              </label>
              <Textarea
                id={`edit-tema-descriere-${id}`}
                name="descriere"
                defaultValue={descriere}
                maxLength={DISCUTII_LIMITS.descriere}
                rows={5}
                disabled={pending}
                className="min-h-28 resize-none overflow-y-hidden rounded-none! border-0! bg-transparent! px-0! shadow-none! ring-0! focus-visible:border-transparent! focus-visible:ring-0! dark:bg-transparent! sm:max-h-80 sm:resize-y sm:overflow-y-auto sm:rounded-lg! sm:border! sm:border-input! sm:px-2.5! sm:dark:bg-input/30!"
              />
            </div>
          </div>
          <DialogFooter className="shrink-0 flex-row!">
            <DialogClose
              render={<Button type="button" variant="outline" className="flex-1" disabled={pending} />}
            >
              Renunță
            </DialogClose>
            <Button type="submit" className="flex-1" disabled={pending}>
              {pending ? <LoaderCircleIcon className="animate-spin" /> : <PencilIcon />}
              {pending ? "Se salvează…" : "Salvează"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function EditDiscutieComentariuButton({
  comentariu,
  onUpdated,
}: {
  comentariu: DiscutieComentariu;
  onUpdated: (comentariu: DiscutieComentariu) => void;
}) {
  const { toast } = useAdminToast();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="text-muted-foreground/70 hover:text-foreground"
            aria-label="Editează mesajul"
          >
            <PencilIcon />
          </Button>
        }
      />
      <DialogContent className={fullScreenMobileDialogClassName}>
        <DialogHeader className="shrink-0">
          <DialogTitle>Editează mesajul</DialogTitle>
          <DialogDescription>Salvează modificările aduse mesajului.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            startTransition(() => {
              void editDiscutieComentariu(
                comentariu.id,
                comentariu.tema_id,
                String(formData.get("continut") ?? ""),
              )
                .then((updated) => {
                  onUpdated(updated);
                  setOpen(false);
                })
                .catch((error: unknown) => {
                  toast({
                    title: "Nu s-a putut edita",
                    description: error instanceof Error ? error.message : "Încearcă din nou.",
                    variant: "error",
                  });
                });
            });
          }}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4 pr-1">
            <Textarea
              name="continut"
              defaultValue={comentariu.continut}
              maxLength={DISCUTII_LIMITS.comentariu}
              rows={5}
              required
              disabled={pending}
              className="min-h-28 resize-none overflow-y-hidden rounded-none! border-0! bg-transparent! px-0! shadow-none! ring-0! focus-visible:border-transparent! focus-visible:ring-0! dark:bg-transparent! sm:max-h-80 sm:resize-y sm:overflow-y-auto sm:rounded-lg! sm:border! sm:border-input! sm:px-2.5! sm:dark:bg-input/30!"
            />
          </div>
          <DialogFooter className="shrink-0 flex-row!">
            <DialogClose
              render={<Button type="button" variant="outline" className="flex-1" disabled={pending} />}
            >
              Renunță
            </DialogClose>
            <Button type="submit" className="flex-1" disabled={pending}>
              {pending ? <LoaderCircleIcon className="animate-spin" /> : <PencilIcon />}
              {pending ? "Se salvează…" : "Salvează"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
