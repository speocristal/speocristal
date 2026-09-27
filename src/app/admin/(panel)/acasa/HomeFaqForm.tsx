"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2Icon, PlusIcon, Trash2Icon } from "lucide-react";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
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
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { Button } from "@/components/admin-ui/button";
import { Field, FieldError, FieldGroup } from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import { Textarea } from "@/components/admin-ui/textarea";
import type { HomeFaqEntry } from "@/lib/home-data";
import { deleteHomeFaqRowAction, saveHomeFaqAction, type HomeFaqFormState } from "./actions";

type FaqRow = { key: string; intrebare: string; raspuns: string };

function faqRowsFromData(faq: HomeFaqEntry[]): FaqRow[] {
  if (faq.length === 0) {
    return [{ key: "0", intrebare: "", raspuns: "" }];
  }
  return faq.map((row) => ({
    key: String(row.id),
    intrebare: row.intrebare,
    raspuns: row.raspuns,
  }));
}

function faqSnapshotKey(faq: HomeFaqEntry[]) {
  return faq.map((row) => `${row.id}:${row.intrebare}:${row.raspuns}`).join("|");
}

function faqPreviewLabel(intrebare: string) {
  const trimmed = intrebare.trim();
  if (!trimmed) {
    return "Întrebare fără titlu";
  }
  return trimmed.length > 80 ? `${trimmed.slice(0, 80)}…` : trimmed;
}

export function HomeFaqForm({ faq }: { faq: HomeFaqEntry[] }) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const formRef = useRef<HTMLFormElement>(null);
  const serverFaqKeyRef = useRef(faqSnapshotKey(faq));
  const [state, formAction, pending] = useActionState<HomeFaqFormState, FormData>(
    saveHomeFaqAction,
    undefined,
  );
  const [faqRows, setFaqRows] = useState<FaqRow[]>(() => faqRowsFromData(faq));
  const [formEpoch, setFormEpoch] = useState(0);
  const [deletePending, startDeleteTransition] = useTransition();

  useEffect(() => {
    const nextKey = faqSnapshotKey(faq);
    if (nextKey === serverFaqKeyRef.current) {
      return;
    }
    serverFaqKeyRef.current = nextKey;
    setFaqRows(faqRowsFromData(faq));
    setFormEpoch((epoch) => epoch + 1);
  }, [faq]);

  useEffect(() => {
    if (state?.success) {
      router.refresh();
      toast({
        title: "FAQ salvat",
        description: "Modificările sunt vizibile pe site.",
        variant: "success",
      });
    }
  }, [state?.success, router, toast]);

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut salva FAQ-ul", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  useEffect(() => {
    if (state?.fieldErrors?.faq) {
      toast({
        title: "Verifică formularul",
        description: state.fieldErrors.faq,
        variant: "error",
      });
    }
  }, [state?.fieldErrors?.faq, toast]);

  const confirmDeleteRow = (index: number, intrebare: string) => {
    const form = formRef.current;
    if (!form || faqRows.length <= 1) {
      return;
    }

    const formData = new FormData(form);
    formData.set("remove_index", String(index));

    startDeleteTransition(() => {
      void deleteHomeFaqRowAction(formData).then((result) => {
        if (result?.success) {
          router.refresh();
          toast({
            title: "Întrebare ștearsă",
            description: `„${faqPreviewLabel(intrebare)}” a fost eliminată de pe site.`,
            variant: "success",
          });
          return;
        }
        if (result?.fieldErrors?.faq) {
          toast({
            title: "Nu s-a putut șterge",
            description: result.fieldErrors.faq,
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
            {state?.fieldErrors?.faq ? (
              <FieldError className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
                {state.fieldErrors.faq}
              </FieldError>
            ) : null}
            <ul className="space-y-6">
              {faqRows.map((row, index) => (
                <li key={`${row.key}-${formEpoch}`} className="rounded-xl border border-border/60 p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Întrebarea {index + 1}
                    </span>
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground hover:text-destructive"
                            aria-label={`Șterge întrebarea: ${faqPreviewLabel(row.intrebare)}`}
                            disabled={faqRows.length <= 1 || deletePending}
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
                          <AlertDialogTitle>Ștergi această întrebare?</AlertDialogTitle>
                          <AlertDialogDescription>
                            „{faqPreviewLabel(row.intrebare)}” va fi eliminată definitiv de pe site.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Renunță</AlertDialogCancel>
                          <AlertDialogAction
                            type="button"
                            variant="destructive"
                            onClick={() => confirmDeleteRow(index, row.intrebare)}
                          >
                            Șterge
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                  <div className="space-y-3">
                    <Input
                      name="faq_intrebare"
                      defaultValue={row.intrebare}
                      placeholder="Întrebare"
                      className="text-foreground"
                    />
                    <Textarea
                      name="faq_raspuns"
                      defaultValue={row.raspuns}
                      placeholder="Răspuns"
                      rows={4}
                      className="text-foreground"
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
                setFaqRows((current) => [
                  ...current,
                  { key: `new-${Date.now()}`, intrebare: "", raspuns: "" },
                ])
              }
            >
              <PlusIcon />
              Adaugă întrebare
            </Button>
          </Field>
        </AdminFormPanel>

        <div className="flex justify-end">
          <Button type="submit" disabled={pending || deletePending}>
            {pending ? "Se salvează…" : "Salvează FAQ-ul"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
