"use client";

import { useId, useState } from "react";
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
import { GripVerticalIcon, PlusIcon, XIcon } from "lucide-react";
import { AdminRemoveMediaButton } from "@/app/admin/_components/AdminRemoveMediaButton";
import { Button } from "@/components/admin-ui/button";
import { Input } from "@/components/admin-ui/input";
import { Textarea } from "@/components/admin-ui/textarea";
import {
  GALERIE_VIDEO_DESCRIERE_MAX,
  type GalerieVideoItem,
} from "@/lib/galerie-video";
import { cn } from "cn";
import { parseYoutubeVideoId, youtubeThumbnailUrl } from "@/lib/youtube";

type YoutubeGalerieEditorProps = {
  maxVideos: number;
  defaultValue?: GalerieVideoItem[];
};

function SortableVideoRow({
  item,
  index,
  onDescriereChange,
  onRemove,
}: {
  item: GalerieVideoItem;
  index: number;
  onDescriereChange: (id: string, descriere: string) => void;
  onRemove: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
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
        "grid gap-3 rounded-lg border bg-muted/20 p-3 sm:grid-cols-[auto_8rem_1fr]",
        isDragging && "z-10 shadow-md ring-1 ring-border",
      )}
    >
      <input type="hidden" name="videouriYoutubeId" value={item.id} />
      <input type="hidden" name="videouriYoutubeDescriere" value={item.descriere} />

      <button
        type="button"
        className="inline-flex size-9 cursor-grab items-center justify-center self-start rounded-md text-muted-foreground hover:bg-muted active:cursor-grabbing"
        aria-label={`Trage pentru ordine: video ${index + 1}`}
        {...attributes}
        {...listeners}
      >
        <GripVerticalIcon className="size-4" aria-hidden />
      </button>

      <div className="relative aspect-video overflow-hidden rounded-md border bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element -- thumbnail YouTube */}
        <img
          src={youtubeThumbnailUrl(item.id)}
          alt={`Video ${index + 1}`}
          className="size-full object-cover"
          loading="lazy"
        />
        <AdminRemoveMediaButton
          title={`Scoți video-ul ${index + 1} din listă?`}
          onConfirm={() => onRemove(item.id)}
          trigger={
            <Button
              type="button"
              variant="secondary"
              size="icon-sm"
              aria-label={`Scoate video-ul ${index + 1}`}
              className="absolute top-1 right-1 shadow-sm"
            />
          }
          triggerChildren={<XIcon />}
        />
      </div>

      <div className="min-w-0 space-y-1.5">
        <label htmlFor={`video-desc-${item.id}`} className="text-xs font-medium text-muted-foreground">
          Descriere (pe card)
        </label>
        <Textarea
          id={`video-desc-${item.id}`}
          rows={2}
          maxLength={GALERIE_VIDEO_DESCRIERE_MAX}
          value={item.descriere}
          placeholder="Scurt text vizibil sub miniatură…"
          onChange={(event) => onDescriereChange(item.id, event.target.value)}
          className="min-h-[4.5rem] resize-y bg-background"
        />
        <p className="text-xs text-muted-foreground tabular-nums">
          {item.descriere.length}/{GALERIE_VIDEO_DESCRIERE_MAX}
        </p>
      </div>
    </li>
  );
}

/** Galerie YouTube cu descriere pe card și ordine (drag). */
export function YoutubeGalerieEditor({
  maxVideos,
  defaultValue = [],
}: YoutubeGalerieEditorProps) {
  const dndId = useId();
  const [items, setItems] = useState<GalerieVideoItem[]>(defaultValue);
  const [draft, setDraft] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const addLink = () => {
    const id = parseYoutubeVideoId(draft);
    if (!id) {
      setInputError("Link YouTube invalid. Ex.: https://www.youtube.com/watch?v=…");
      return;
    }
    if (items.some((item) => item.id === id)) {
      setInputError("Acest video este deja în listă.");
      return;
    }
    if (items.length >= maxVideos) {
      setInputError(`Poți adăuga cel mult ${maxVideos} video-uri.`);
      return;
    }
    setItems((current) => [...current, { id, descriere: "" }]);
    setDraft("");
    setInputError(null);
  };

  const updateDescriere = (id: string, descriere: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, descriere: descriere.slice(0, GALERIE_VIDEO_DESCRIERE_MAX) }
          : item,
      ),
    );
  };

  const remove = (id: string) => setItems((current) => current.filter((item) => item.id !== id));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    setItems((current) => {
      const oldIndex = current.findIndex((item) => item.id === active.id);
      const newIndex = current.findIndex((item) => item.id === over.id);
      if (oldIndex < 0 || newIndex < 0) {
        return current;
      }
      return arrayMove(current, oldIndex, newIndex);
    });
  };

  return (
    <div className="grid gap-3">
      {items.length > 0 ? (
        <DndContext
          id={dndId}
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
            <ul className="grid gap-3">
              {items.map((item, index) => (
                <SortableVideoRow
                  key={item.id}
                  item={item}
                  index={index}
                  onDescriereChange={updateDescriere}
                  onRemove={remove}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <Input
          type="url"
          inputMode="url"
          placeholder="https://www.youtube.com/watch?v=…"
          value={draft}
          disabled={items.length >= maxVideos}
          aria-invalid={Boolean(inputError)}
          onChange={(event) => {
            setDraft(event.target.value);
            setInputError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addLink();
            }
          }}
          className="sm:max-w-md"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={items.length >= maxVideos || !draft.trim()}
          onClick={addLink}
        >
          <PlusIcon />
          Adaugă video
        </Button>
      </div>
      {inputError ? (
        <p className="text-sm text-destructive" role="alert">
          {inputError}
        </p>
      ) : null}
      <p className="text-xs text-muted-foreground">
        {items.length}/{maxVideos} · trage de ⋮⋮ pentru ordine · link YouTube sau youtu.be
      </p>
    </div>
  );
}
