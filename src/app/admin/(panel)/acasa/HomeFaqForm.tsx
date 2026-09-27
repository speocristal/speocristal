"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2Icon, PlusIcon, Trash2Icon } from "lucide-react";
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
import { saveHomeFaqAction, type HomeFaqFormState } from "./actions";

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

function faqPreviewLabel(intrebare: string) {
  const trimmed = intrebare.trim();
  if (!trimmed) {
    return "Întrebare fără titlu";
  }
  return trimmed.length > 80 ? `${trimmed.slice(0, 80)}…` : trimmed;
}

export function HomeFaqForm({ faq }: { faq: HomeFaqEntry[] }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<HomeFaqFormState, FormData>(
    saveHomeFaqAction,
    undefined,
  );
  const [faqRows, setFaqRows] = useState<FaqRow[]>(() => faqRowsFromData(faq));
  const [formEpoch, setFormEpoch] = useState(0);

  useEffect(() => {
    setFaqRows(faqRowsFromData(faq));
    setFormEpoch((epoch) => epoch + 1);
  }, [faq]);

  useEffect(() => {
    if (state?.success) {
      router.refresh();
    }
  }, [state?.success, router]);

  const removeRow = (key: string) => {
    setFaqRows((current) =>
      current.length <= 1 ? current : current.filter((row) => row.key !== key),
    );
  };

  return (
    <form action={formAction}>
      <FieldGroup className="gap-6">
        {state?.success ? (
          <p
            className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-800 dark:text-emerald-200"
            role="status"
          >
            <CheckCircle2Icon className="size-4 shrink-0" aria-hidden />
            FAQ salvat. Modificările sunt vizibile pe site.
          </p>
        ) : null}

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
                            disabled={faqRows.length <= 1}
                          />
                        }
                      >
                        <Trash2Icon />
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Ștergi această întrebare?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Vei elimina din listă: „{faqPreviewLabel(row.intrebare)}”. Apasă „Salvează
                            FAQ-ul” ca să se actualizeze și site-ul public.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Renunță</AlertDialogCancel>
                          <AlertDialogAction variant="destructive" onClick={() => removeRow(row.key)}>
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

        {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}

        <div className="flex justify-end">
          <Button type="submit" disabled={pending}>
            {pending ? "Se salvează…" : "Salvează FAQ-ul"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
