"use client";

import { useEffect, useId, useState, useTransition } from "react";
import Link from "next/link";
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
import {
  ExternalLinkIcon,
  GripVerticalIcon,
  ImagesIcon,
  MapPinIcon,
  PencilIcon,
  VideoIcon,
} from "lucide-react";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { Button } from "@/components/admin-ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import { cn } from "cn";
import { reorderPesteriAction } from "./actions";
import { DeletePesteraButton } from "./DeletePesteraButton";
import { PesteraPublicatToggle } from "./PesteraPublicatToggle";

export type AdminPesteraListRow = {
  id: number;
  titlu: string;
  excerpt: string;
  locatie: string | null;
  imageCount: number;
  videoCount: number;
  publicat: boolean;
  publicHref: string;
  adminEditHref: string;
};

type AdminPesteriSortableTableProps = {
  entries: AdminPesteraListRow[];
};

function SortablePesteraRow({
  entry,
  disabled,
}: {
  entry: AdminPesteraListRow;
  disabled: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: entry.id,
    disabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <TableRow
      ref={setNodeRef}
      style={style}
      className={cn("hover:bg-muted/30", isDragging && "relative z-10 bg-muted/80 shadow-sm")}
    >
      <TableCell className="w-12 px-3 align-middle">
        <button
          type="button"
          className={cn(
            "inline-flex size-8 cursor-grab items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing",
            disabled && "pointer-events-none opacity-40",
          )}
          aria-label={`Trage pentru a reordona: ${entry.titlu}`}
          {...attributes}
          {...listeners}
        >
          <GripVerticalIcon className="size-4" aria-hidden />
        </button>
      </TableCell>
      <TableCell className="max-w-xl px-5 whitespace-normal">
        <Link href={entry.adminEditHref} className="font-medium hover:underline">
          {entry.titlu}
        </Link>
        <p className="mt-0.5 line-clamp-1 text-muted-foreground">{entry.excerpt}</p>
      </TableCell>
      <TableCell className="hidden px-5 text-muted-foreground md:table-cell">
        {entry.locatie ? (
          <span className="inline-flex items-center gap-1.5">
            <MapPinIcon className="size-3.5 shrink-0" aria-hidden />
            {entry.locatie}
          </span>
        ) : null}
      </TableCell>
      <TableCell className="hidden px-3 py-4 text-center lg:table-cell">
        <PesteraPublicatToggle id={entry.id} titlu={entry.titlu} publicat={entry.publicat} />
      </TableCell>
      <TableCell className="hidden px-5 text-right text-muted-foreground sm:table-cell">
        <div className="inline-flex items-center justify-end gap-3">
          {entry.imageCount > 0 ? (
            <span
              className="inline-flex items-center gap-1 tabular-nums"
              title="Imagini (copertă + galerie)"
            >
              <ImagesIcon className="size-3.5" aria-hidden />
              {entry.imageCount}
            </span>
          ) : null}
          {entry.videoCount > 0 ? (
            <span className="inline-flex items-center gap-1 tabular-nums" title="Video YouTube">
              <VideoIcon className="size-3.5" aria-hidden />
              {entry.videoCount}
            </span>
          ) : null}
        </div>
      </TableCell>
      <TableCell className="px-5 text-right">
        <div className="flex items-center justify-end gap-1">
          {entry.publicat ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Vezi pe site: ${entry.titlu}`}
              nativeButton={false}
              render={
                <a href={entry.publicHref} target="_blank" rel="noreferrer" />
              }
            >
              <ExternalLinkIcon />
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Editează ${entry.titlu}`}
            nativeButton={false}
            render={<Link href={entry.adminEditHref} />}
          >
            <PencilIcon />
          </Button>
          <DeletePesteraButton id={entry.id} label={entry.titlu} />
        </div>
      </TableCell>
    </TableRow>
  );
}

export function AdminPesteriSortableTable({ entries: initialEntries }: AdminPesteriSortableTableProps) {
  const dndId = useId();
  const router = useRouter();
  const { toast } = useAdminToast();
  const [items, setItems] = useState(initialEntries);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setItems(initialEntries);
  }, [initialEntries]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || pending) {
      return;
    }

    const oldIndex = items.findIndex((row) => row.id === active.id);
    const newIndex = items.findIndex((row) => row.id === over.id);
    if (oldIndex < 0 || newIndex < 0) {
      return;
    }

    const next = arrayMove(items, oldIndex, newIndex);
    setItems(next);

    startTransition(() => {
      void reorderPesteriAction(next.map((row) => row.id)).then((result) => {
        if (result?.error) {
          toast({
            title: "Nu s-a putut salva ordinea",
            description: result.error,
            variant: "error",
          });
          router.refresh();
          return;
        }
        toast({
          title: "Ordine salvată",
          description: "Lista de pe /pesteri a fost actualizată.",
          variant: "success",
        });
      });
    });
  };

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <Table className="admin-bento-table">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-11 w-12 px-3">
              <span className="sr-only">Trage pentru ordine</span>
            </TableHead>
            <TableHead className="h-11 px-5">Nume</TableHead>
            <TableHead className="hidden px-5 md:table-cell">Locație</TableHead>
            <TableHead className="hidden px-3 text-center lg:table-cell">Publicat</TableHead>
            <TableHead className="hidden px-5 text-right sm:table-cell">
              <span className="sr-only">Imagini</span>
            </TableHead>
            <TableHead className="w-28 px-5 text-right">
              <span className="sr-only">Acțiuni</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <SortableContext items={items.map((row) => row.id)} strategy={verticalListSortingStrategy}>
            {items.map((entry) => (
              <SortablePesteraRow key={entry.id} entry={entry} disabled={pending} />
            ))}
          </SortableContext>
        </TableBody>
      </Table>
    </DndContext>
  );
}
