"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { LoaderCircleIcon, SendIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { UserAvatar } from "@/app/admin/_components/UserAvatar";
import { Button } from "@/components/admin-ui/button";
import { Textarea } from "@/components/admin-ui/textarea";
import { createClient } from "@/lib/supabase/client";
import type { DiscutieComentariu, DiscutieTema } from "@/lib/discutii";
import { DISCUTII_LIMITS } from "@/lib/discutii";
import type { DiscutieAuthorSnapshot } from "@/lib/discutii-authors";
import { formatDiscutieDateTime } from "./discutii-datetime";
import { postDiscutieComentariu, type DiscutieComentariuFormState } from "./actions";
import { DeleteDiscutieComentariuButton } from "./DeleteDiscutieButton";
import { EditDiscutieComentariuButton } from "./EditDiscutieButton";

function MobileViewportPortal({ children }: { children: ReactNode }) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (!isMobile) {
    return children;
  }

  return createPortal(<div className="admin-app">{children}</div>, document.body);
}

function mapRealtimeRow(row: Record<string, unknown>): DiscutieComentariu | null {
  const id = Number(row.id);
  const tema_id = Number(row.tema_id);
  if (!Number.isInteger(id) || !Number.isInteger(tema_id)) {
    return null;
  }
  const continut = String(row.continut ?? "");
  const creat_de = String(row.creat_de ?? "");
  const created_at = String(row.created_at ?? "");
  if (!creat_de || !created_at) {
    return null;
  }
  return { id, tema_id, continut, creat_de, created_at };
}

function appendUnique(prev: DiscutieComentariu[], row: DiscutieComentariu) {
  if (prev.some((item) => item.id === row.id)) {
    return prev;
  }
  return [...prev, row];
}

function DiscutieMesaj({
  author,
  createdAt,
  children,
  isOwn,
  messageActions,
}: {
  author: DiscutieAuthorSnapshot;
  createdAt: string;
  children: string;
  isOwn: boolean;
  messageActions?: ReactNode;
}) {
  return (
    <article className={`flex items-end gap-2.5 ${isOwn ? "justify-end" : "justify-start"}`}>
      {!isOwn ? (
        <UserAvatar
          email={author.email}
          prenume={author.prenume}
          nume={author.nume}
          avatarUrl={author.avatarUrl}
          className="mb-5"
        />
      ) : null}
      <div className={`flex max-w-[85%] flex-col sm:max-w-[62%] ${isOwn ? "items-end" : "items-start"}`}>
        {!isOwn ? (
          <span className="mb-1 px-1 text-xs font-medium text-muted-foreground">
            {author.displayName}
          </span>
        ) : null}
        <div
          className={`rounded-2xl border px-4 py-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)] ${
            isOwn
              ? "rounded-br-md border-border/70 bg-muted/75"
              : "rounded-bl-md border-border/60 bg-background/85"
          }`}
        >
          <p className="whitespace-pre-wrap text-sm leading-6 text-foreground">{children}</p>
        </div>
        <div className="mt-1 flex items-center gap-1 px-1">
          <time
            className="text-[11px] tabular-nums text-muted-foreground"
            dateTime={createdAt}
          >
            {formatDiscutieDateTime(createdAt)}
          </time>
          {messageActions}
        </div>
      </div>
    </article>
  );
}

export function DiscutieThread({
  tema,
  initialComentarii,
  authorsByUserId,
  currentUserId,
  canModerate,
}: {
  tema: DiscutieTema;
  initialComentarii: DiscutieComentariu[];
  authorsByUserId: Record<string, DiscutieAuthorSnapshot>;
  currentUserId: string;
  canModerate: boolean;
}) {
  const [comentarii, setComentarii] = useState(initialComentarii);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const composerRef = useRef<HTMLFormElement>(null);
  const [composerHeight, setComposerHeight] = useState(96);
  const [formKey, setFormKey] = useState(0);
  const temaAuthor = authorsByUserId[tema.creat_de];

  useEffect(() => {
    setComentarii(initialComentarii);
  }, [initialComentarii]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`discutii-comentarii-${tema.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "discutii_comentarii",
          filter: `tema_id=eq.${tema.id}`,
        },
        (payload) => {
          const row = mapRealtimeRow(payload.new as Record<string, unknown>);
          if (!row) {
            return;
          }
          setComentarii((prev) => appendUnique(prev, row));
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "discutii_comentarii",
          filter: `tema_id=eq.${tema.id}`,
        },
        (payload) => {
          const row = mapRealtimeRow(payload.new as Record<string, unknown>);
          if (row) {
            setComentarii((prev) =>
              prev.map((item) => (item.id === row.id ? row : item)),
            );
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "discutii_comentarii",
        },
        (payload) => {
          const deletedId = Number((payload.old as Record<string, unknown>).id);
          const deletedTemaId = Number((payload.old as Record<string, unknown>).tema_id);
          if (Number.isInteger(deletedId) && deletedTemaId === tema.id) {
            setComentarii((prev) => prev.filter((item) => item.id !== deletedId));
          }
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [tema.id]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [comentarii.length, composerHeight]);

  const boundAction = useMemo(
    () => postDiscutieComentariu.bind(null, tema.id),
    [tema.id],
  );
  const [state, action, pending] = useActionState<DiscutieComentariuFormState, FormData>(
    boundAction,
    undefined,
  );

  useEffect(() => {
    const comentariu = state?.comentariu;
    if (!comentariu) {
      return;
    }
    setComentarii((prev) => appendUnique(prev, comentariu));
    setFormKey((k) => k + 1);
  }, [state?.comentariu]);

  useEffect(() => {
    if (formKey > 0) {
      textareaRef.current?.focus();
    }
  }, [formKey]);

  useEffect(() => {
    const composer = composerRef.current;
    if (!composer) {
      return;
    }

    const updateHeight = () => setComposerHeight(Math.ceil(composer.getBoundingClientRect().height));
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(composer);
    return () => observer.disconnect();
  });

  const descriere = tema.descriere.trim();

  return (
    <div className="discussion-thread sm:space-y-4">
      <AdminBentoTile className="discussion-messages raport-detail-card min-h-[24rem] gap-5 overflow-hidden p-4 sm:gap-6 sm:p-7">
        {descriere && temaAuthor ? (
          <DiscutieMesaj
            author={temaAuthor}
            createdAt={tema.created_at}
            isOwn={tema.creat_de === currentUserId}
          >
            {descriere}
          </DiscutieMesaj>
        ) : null}
        {comentarii.length === 0 ? (
          <p className="my-auto px-4 py-8 text-center text-sm text-muted-foreground sm:px-5">
            Niciun comentariu încă. Fii primul care răspunde.
          </p>
        ) : (
          comentarii.map((comentariu) => {
            const author =
              authorsByUserId[comentariu.creat_de] ??
              ({
                userId: comentariu.creat_de,
                displayName: comentariu.creat_de,
                email: comentariu.creat_de,
                prenume: null,
                nume: null,
                avatarUrl: null,
                membruId: null,
              } satisfies DiscutieAuthorSnapshot);

            return (
              <DiscutieMesaj
                key={comentariu.id}
                author={author}
                createdAt={comentariu.created_at}
                isOwn={comentariu.creat_de === currentUserId}
                messageActions={
                  canModerate || comentariu.creat_de === currentUserId ? (
                    <span className="flex items-center">
                      {comentariu.creat_de === currentUserId ? (
                        <EditDiscutieComentariuButton
                          comentariu={comentariu}
                          onUpdated={(updated) => {
                            setComentarii((prev) =>
                              prev.map((item) => (item.id === updated.id ? updated : item)),
                            );
                          }}
                        />
                      ) : null}
                      <DeleteDiscutieComentariuButton
                        id={comentariu.id}
                        temaId={tema.id}
                        onDeleted={(deletedId) => {
                          setComentarii((prev) =>
                            prev.filter((item) => item.id !== deletedId),
                          );
                        }}
                      />
                    </span>
                  ) : undefined
                }
              >
                {comentariu.continut}
              </DiscutieMesaj>
            );
          })
        )}
      </AdminBentoTile>

      <MobileViewportPortal>
        <form
          ref={composerRef}
          action={action}
          className="discussion-composer fixed inset-x-0 bottom-0 z-40 sm:static sm:p-0"
        >
          <AdminBentoTile className="discussion-composer-card raport-detail-card mx-auto max-w-7xl gap-2 p-2.5 sm:p-4">
          <label htmlFor="discutie-comentariu" className="sr-only">
            Mesaj
          </label>
          <div className="flex items-end gap-2">
            <Textarea
              id="discutie-comentariu"
              name="continut"
              key={formKey}
              ref={textareaRef}
              rows={2}
              required
              maxLength={DISCUTII_LIMITS.comentariu}
              defaultValue=""
              placeholder="Scrie un mesaj…"
              className="max-h-36 min-h-12 flex-1 resize-none rounded-2xl py-3 sm:min-h-16"
              onInput={(event) => {
                const textarea = event.currentTarget;
                textarea.style.height = "auto";
                textarea.style.height = `${Math.min(textarea.scrollHeight, 144)}px`;
              }}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing &&
                  window.matchMedia("(min-width: 640px)").matches
                ) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <Button
              type="submit"
              size="icon-lg"
              disabled={pending}
              aria-label={pending ? "Se trimite mesajul" : "Trimite mesajul"}
              className="size-11 shrink-0 rounded-full"
            >
              {pending ? (
                <LoaderCircleIcon className="size-5 animate-spin" aria-hidden />
              ) : (
                <SendIcon className="size-5" aria-hidden />
              )}
            </Button>
          </div>
          <p className="hidden px-2 text-[11px] text-muted-foreground sm:block">
            Enter pentru trimitere · Shift + Enter pentru rând nou
          </p>
          {state?.fieldErrors?.continut ? (
            <p className="text-sm text-destructive">{state.fieldErrors.continut}</p>
          ) : null}
          {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
          </AdminBentoTile>
        </form>
      </MobileViewportPortal>
      <div
        className="discussion-composer-spacer sm:hidden"
        style={{ height: `${composerHeight}px` }}
        aria-hidden
      />
      <div ref={scrollEndRef} className="h-px" aria-hidden />
    </div>
  );
}