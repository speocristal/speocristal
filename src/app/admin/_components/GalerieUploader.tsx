"use client";

import { useId, useRef, useState } from "react";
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
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon, ImagePlusIcon, Loader2Icon, XIcon } from "lucide-react";
import { AdminRemoveMediaButton } from "@/app/admin/_components/AdminRemoveMediaButton";
import { Button } from "@/components/admin-ui/button";
import { ACCEPTED_IMAGE_TYPES } from "@/app/admin/(panel)/noutati/upload";
import { cn } from "cn";

type GalerieUploaderProps = {
  name: string;
  defaultValue?: string[];
  maxImages: number;
  uploadImage: (file: File) => Promise<string>;
  onError?: (message: string) => void;
};

function SortableGalerieImage({
  url,
  index,
  onRemove,
  sortable,
}: {
  url: string;
  index: number;
  onRemove: () => void;
  sortable: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: url,
    disabled: !sortable,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const dragProps = sortable ? { ...attributes, ...listeners } : {};

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative aspect-square overflow-hidden rounded-md border bg-muted",
        sortable && "cursor-grab touch-none active:cursor-grabbing",
        isDragging && "z-10 shadow-md ring-2 ring-primary/40",
      )}
      aria-label={sortable ? `Imagine ${index + 1} — trage pentru ordine` : undefined}
      {...dragProps}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- previzualizare */}
      <img
        src={url}
        alt={`Imagine ${index + 1}`}
        className="pointer-events-none size-full object-cover select-none"
        loading="lazy"
        draggable={false}
      />
      <span className="pointer-events-none absolute top-1 left-1 z-10 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
        {index + 1}
      </span>
      {sortable ? (
        <span className="pointer-events-none absolute bottom-1 left-1 z-10 inline-flex items-center gap-0.5 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-medium text-white">
          <GripVerticalIcon className="size-3" aria-hidden />
          Trage
        </span>
      ) : null}
      <div className="absolute top-1 right-1 z-10" onPointerDown={(event) => event.stopPropagation()}>
        <AdminRemoveMediaButton
          title={`Scoți imaginea ${index + 1} din galerie?`}
          onConfirm={onRemove}
          trigger={
            <Button
              type="button"
              variant="secondary"
              size="icon-sm"
              aria-label={`Scoate imaginea ${index + 1}`}
              className="cursor-pointer shadow-sm"
            />
          }
          triggerChildren={<XIcon />}
        />
      </div>
    </li>
  );
}

/** Galerie foto: upload în Storage + inputuri ascunse pentru formular. */
export function GalerieUploader({
  name,
  defaultValue = [],
  maxImages,
  uploadImage,
  onError,
}: GalerieUploaderProps) {
  const dndId = useId();
  const [urls, setUrls] = useState<string[]>(defaultValue);
  const [pending, setPending] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const full = urls.length + pending >= maxImages;
  const sortable = urls.length > 1 && pending === 0;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    setUrls((current) => {
      const oldIndex = current.indexOf(String(active.id));
      const newIndex = current.indexOf(String(over.id));
      if (oldIndex < 0 || newIndex < 0) {
        return current;
      }
      return arrayMove(current, oldIndex, newIndex);
    });
  };

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) {
      return;
    }
    const room = maxImages - urls.length - pending;
    const selected = Array.from(files).slice(0, Math.max(room, 0));
    if (selected.length < files.length) {
      onError?.(`Galeria poate avea cel mult ${maxImages} imagini.`);
    }
    setPending((p) => p + selected.length);

    await Promise.all(
      selected.map(async (file) => {
        try {
          const url = await uploadImage(file);
          setUrls((current) => (current.includes(url) ? current : [...current, url]));
        } catch (error) {
          onError?.(error instanceof Error ? error.message : "Încărcarea a eșuat.");
        } finally {
          setPending((p) => p - 1);
        }
      }),
    );

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const remove = (url: string) => setUrls((current) => current.filter((u) => u !== url));

  return (
    <div className="grid gap-3">
      {urls.map((url) => (
        <input key={url} type="hidden" name={name} value={url} />
      ))}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        multiple
        className="hidden"
        onChange={(event) => void addFiles(event.target.files)}
      />

      {urls.length > 0 || pending > 0 ? (
        <DndContext
          id={dndId}
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={urls} strategy={rectSortingStrategy}>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
              {urls.map((url, index) => (
                <SortableGalerieImage
                  key={url}
                  url={url}
                  index={index}
                  sortable={sortable}
                  onRemove={() => remove(url)}
                />
              ))}
              {Array.from({ length: pending }).map((_, i) => (
                <li
                  key={`pending-${i}`}
                  className="flex aspect-square items-center justify-center rounded-md border border-dashed bg-muted/50 text-muted-foreground"
                >
                  <Loader2Icon className="size-5 animate-spin" />
                </li>
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      ) : null}

      {sortable ? (
        <p className="text-xs text-muted-foreground">
          Trage orice imagine pentru ordinea din galerie (vezi eticheta „Trage”). Salvează formularul
          la final.
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={full}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlusIcon />
          Adaugă imagini
        </Button>
        <span className="text-xs text-muted-foreground">
          {urls.length}/{maxImages} · JPG, PNG, WebP, GIF, AVIF · max. 10 MB
        </span>
      </div>
    </div>
  );
}
