"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2Icon, PlusIcon, Trash2Icon } from "lucide-react";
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
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import type { HomeSponsorEntry } from "@/lib/home-data";
import {
  deleteHomeSponsorRowAction,
  saveHomeSponsorsAction,
  type HomeSponsorsFormState,
} from "./actions";
import { SponsorLogoUploader } from "./SponsorLogoUploader";

type SponsorRow = { key: string; nume: string; url: string; logo_url: string };

function sponsorRowsFromData(sponsori: HomeSponsorEntry[]): SponsorRow[] {
  if (sponsori.length === 0) {
    return [{ key: "0", nume: "", url: "", logo_url: "" }];
  }
  return sponsori.map((row) => ({
    key: String(row.id),
    nume: row.nume,
    url: row.url ?? "",
    logo_url: row.logo_url ?? "",
  }));
}

function sponsorSnapshotKey(sponsori: HomeSponsorEntry[]) {
  return sponsori
    .map((row) => `${row.id}:${row.nume}:${row.url ?? ""}:${row.logo_url ?? ""}`)
    .join("|");
}

function sponsorPreviewLabel(nume: string) {
  const trimmed = nume.trim();
  return trimmed || "Fără nume";
}

export function HomeSponsorsForm({ sponsori }: { sponsori: HomeSponsorEntry[] }) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const formRef = useRef<HTMLFormElement>(null);
  const serverKeyRef = useRef(sponsorSnapshotKey(sponsori));
  const [state, formAction, pending] = useActionState<HomeSponsorsFormState, FormData>(
    saveHomeSponsorsAction,
    undefined,
  );
  const [sponsorRows, setSponsorRows] = useState<SponsorRow[]>(() => sponsorRowsFromData(sponsori));
  const [formEpoch, setFormEpoch] = useState(0);
  const [deletePending, startDeleteTransition] = useTransition();
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    const nextKey = sponsorSnapshotKey(sponsori);
    if (nextKey === serverKeyRef.current) {
      return;
    }
    serverKeyRef.current = nextKey;
    setSponsorRows(sponsorRowsFromData(sponsori));
    setFormEpoch((epoch) => epoch + 1);
  }, [sponsori]);

  useEffect(() => {
    if (state?.success) {
      router.refresh();
      toast({
        title: "Sponsori salvați",
        description: "Modificările sunt vizibile pe site.",
        variant: "success",
      });
    }
  }, [state?.success, router, toast]);

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut salva", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  useEffect(() => {
    if (state?.fieldErrors?.sponsori) {
      toast({
        title: "Verifică formularul",
        description: state.fieldErrors.sponsori,
        variant: "error",
      });
    }
  }, [state?.fieldErrors?.sponsori, toast]);

  useEffect(() => {
    if (uploadError) {
      toast({ title: "Problemă la încărcare", description: uploadError, variant: "error" });
    }
  }, [uploadError, toast]);

  const confirmDeleteRow = (index: number, nume: string) => {
    const form = formRef.current;
    if (!form) {
      return;
    }

    const formData = new FormData(form);
    formData.set("remove_index", String(index));

    startDeleteTransition(() => {
      void deleteHomeSponsorRowAction(formData).then((result) => {
        if (result?.success) {
          router.refresh();
          toast({
            title: "Sponsor șters",
            description: `„${sponsorPreviewLabel(nume)}” a fost eliminat de pe site.`,
            variant: "success",
          });
          return;
        }
        if (result?.fieldErrors?.sponsori) {
          toast({
            title: "Nu s-a putut șterge",
            description: result.fieldErrors.sponsori,
            variant: "error",
          });
          return;
        }
        if (result?.error) {
          toast({ title: "Nu s-a putut șterge", description: result.error, variant: "error" });
        }
      });
    });
  };

  return (
    <form ref={formRef} action={formAction}>
      <FieldGroup className="gap-6">
        <AdminFormPanel>
          <Field>
            {state?.fieldErrors?.sponsori ? (
              <FieldError className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
                {state.fieldErrors.sponsori}
              </FieldError>
            ) : null}
            <ul className="space-y-6">
              {sponsorRows.map((row, index) => (
                <li key={`${row.key}-${formEpoch}`} className="rounded-xl border border-border/60 p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <FieldLabel className="mb-0">Sponsor {index + 1}</FieldLabel>
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground hover:text-destructive"
                            aria-label={`Șterge sponsorul: ${sponsorPreviewLabel(row.nume)}`}
                            disabled={deletePending}
                          />
                        }
                      >
                        {deletePending ? (
                          <Loader2Icon className="animate-spin" aria-hidden />
                        ) : (
                          <Trash2Icon />
                        )}
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Ștergi acest sponsor?</AlertDialogTitle>
                          <AlertDialogDescription>
                            „{sponsorPreviewLabel(row.nume)}” va fi eliminat definitiv de pe site.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Renunță</AlertDialogCancel>
                          <AlertDialogAction
                            type="button"
                            variant="destructive"
                            onClick={() => confirmDeleteRow(index, row.nume)}
                          >
                            Șterge
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input name="sponsor_nume" defaultValue={row.nume} placeholder="Nume afișat" />
                    <Input
                      name="sponsor_url"
                      type="url"
                      defaultValue={row.url}
                      placeholder="https://… (opțional)"
                    />
                  </div>
                  <div className="mt-4">
                    <FieldDescription className="mb-2">Logo (PNG/SVG/JPG, max. 10 MB)</FieldDescription>
                    <SponsorLogoUploader
                      key={`${row.key}-${formEpoch}`}
                      name="sponsor_logo_url"
                      defaultUrl={row.logo_url}
                      onError={setUploadError}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() =>
                setSponsorRows((current) => [
                  ...current,
                  { key: `new-${Date.now()}`, nume: "", url: "", logo_url: "" },
                ])
              }
            >
              <PlusIcon />
              Adaugă sponsor
            </Button>
          </Field>
        </AdminFormPanel>

        <div className="flex justify-end">
          <Button type="submit" disabled={pending || deletePending}>
            {pending ? "Se salvează…" : "Salvează sponsorii"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
