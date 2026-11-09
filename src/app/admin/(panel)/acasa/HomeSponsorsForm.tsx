"use client";

import { useActionState, useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  type DragEndEvent,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon, Loader2Icon, PlusIcon, Trash2Icon } from "lucide-react";
import { AdminDeleteConfirmDialog } from "@/app/admin/_components/AdminDeleteConfirmDialog";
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
import { cn } from "cn";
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
    .map((row) => `${row.id}:${row.nume}:${row.url ?? ""}:${row.logo_url ?? ""}:${row.ordine}`)
    .join("|");
}

function sponsorPreviewLabel(nume: string) {
  const trimmed = nume.trim();
  return trimmed || "Fără nume";
}

type SortableSponsorRowProps = {
  row: SponsorRow;
  index: number;
  dragDisabled: boolean;
  deletePending: boolean;
  onPatch: (patch: Partial<Pick<SponsorRow, "nume" | "url" | "logo_url">>) => void;
  onRemove: () => void;
  onUploadError: (message: string | null) => void;
};

function SortableSponsorRow({
  row,
  index,
  dragDisabled,
  deletePending,
  onPatch,
  onRemove,
  onUploadError,
}: SortableSponsorRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: row.key,
    disabled: dragDisabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-xl border border-border/60 p-4",
        isDragging && "relative z-10 bg-muted/40 shadow-md ring-1 ring-border",
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            className={cn(
              "inline-flex size-8 shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing",
              dragDisabled && "pointer-events-none opacity-40",
            )}
            aria-label={`Trage pentru ordine: ${sponsorPreviewLabel(row.nume)}`}
            {...attributes}
            {...listeners}
          >
            <GripVerticalIcon className="size-4" aria-hidden />
          </button>
          <FieldLabel className="mb-0">Sponsor {index + 1}</FieldLabel>
        </div>
        <AdminDeleteConfirmDialog
          title="Ștergi acest sponsor?"
          description={`„${sponsorPreviewLabel(row.nume)}” va fi eliminat definitiv de pe site.`}
          onConfirm={onRemove}
          confirmPending={deletePending}
          trigger={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-destructive"
              aria-label={`Șterge sponsorul: ${sponsorPreviewLabel(row.nume)}`}
              disabled={deletePending}
            />
          }
          triggerChildren={
            deletePending ? <Loader2Icon className="animate-spin" aria-hidden /> : <Trash2Icon />
          }
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="sponsor_nume"
          value={row.nume}
          onChange={(event) => onPatch({ nume: event.target.value })}
          placeholder="Nume afișat"
        />
        <Input
          name="sponsor_url"
          type="url"
          value={row.url}
          onChange={(event) => onPatch({ url: event.target.value })}
          placeholder="https://… (opțional)"
        />
      </div>
      <div className="mt-4">
        <FieldDescription className="mb-2">Logo (PNG/SVG/JPG, max. 10 MB)</FieldDescription>
        <SponsorLogoUploader
          name="sponsor_logo_url"
          defaultUrl={row.logo_url}
          onError={onUploadError}
          onUrlChange={(logo_url) => onPatch({ logo_url })}
        />
      </div>
    </li>
  );
}

export function HomeSponsorsForm({ sponsori }: { sponsori: HomeSponsorEntry[] }) {
  const dndId = useId();
  const router = useRouter();
  const { toast } = useAdminToast();
  const formRef = useRef<HTMLFormElement>(null);
  const serverKeyRef = useRef(sponsorSnapshotKey(sponsori));
  const [state, formAction, pending] = useActionState<HomeSponsorsFormState, FormData>(
    saveHomeSponsorsAction,
    undefined,
  );
  const [sponsorRows, setSponsorRows] = useState<SponsorRow[]>(() => sponsorRowsFromData(sponsori));
  const [deletePending, startDeleteTransition] = useTransition();
  const [uploadError, setUploadError] = useState<string | null>(null);

  const dragDisabled = pending || deletePending;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    const nextKey = sponsorSnapshotKey(sponsori);
    if (nextKey === serverKeyRef.current) {
      return;
    }
    serverKeyRef.current = nextKey;
    setSponsorRows(sponsorRowsFromData(sponsori));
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

  const patchRow = (index: number, patch: Partial<Pick<SponsorRow, "nume" | "url" | "logo_url">>) => {
    setSponsorRows((current) =>
      current.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    setSponsorRows((current) => {
      const oldIndex = current.findIndex((row) => row.key === active.id);
      const newIndex = current.findIndex((row) => row.key === over.id);
      if (oldIndex < 0 || newIndex < 0) {
        return current;
      }
      return arrayMove(current, oldIndex, newIndex);
    });
  };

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
            <DndContext
              id={dndId}
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={sponsorRows.map((row) => row.key)}
                strategy={verticalListSortingStrategy}
              >
                <ul className="space-y-6">
                  {sponsorRows.map((row, index) => (
                    <SortableSponsorRow
                      key={row.key}
                      row={row}
                      index={index}
                      dragDisabled={dragDisabled}
                      deletePending={deletePending}
                      onPatch={(patch) => patchRow(index, patch)}
                      onRemove={() => confirmDeleteRow(index, row.nume)}
                      onUploadError={setUploadError}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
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
            <FieldDescription className="mt-3">
              Trage de ⋮⋮ pentru ordinea din caruselul de pe site. La „Salvează”, ordinea listei
              devine ordinea afișată.
            </FieldDescription>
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
