"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  BoldIcon,
  CodeIcon,
  Heading2Icon,
  Heading3Icon,
  ImagePlusIcon,
  ItalicIcon,
  Link2Icon,
  Link2OffIcon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  Redo2Icon,
  StrikethroughIcon,
  TextQuoteIcon,
  UnderlineIcon,
  Undo2Icon,
} from "lucide-react";
import { ACCEPTED_IMAGE_TYPES } from "@/app/admin/(panel)/noutati/upload";
import { Button } from "@/components/admin-ui/button";
import { Separator } from "@/components/admin-ui/separator";
import { Textarea } from "@/components/admin-ui/textarea";
import { Toggle } from "@/components/admin-ui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/admin-ui/tooltip";

type RichTextEditorProps = {
  name: string;
  id?: string;
  defaultValue?: string;
  placeholder?: string;
  invalid?: boolean;
  uploadImage: (file: File) => Promise<string>;
  onUploadError?: (message: string) => void;
};

/**
 * Editor de conținut (Tiptap) care scrie HTML-ul într-un input ascuns, ca să
 * poată fi trimis prin formularul clasic către Server Action.
 */
export function RichTextEditor({
  name,
  id,
  defaultValue = "",
  placeholder = "Introdu conținutul…",
  invalid,
  uploadImage,
  onUploadError,
}: RichTextEditorProps) {
  const [html, setHtml] = useState(defaultValue);
  const [showHtml, setShowHtml] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, defaultProtocol: "https" },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder }),
    ],
    content: defaultValue,
    editorProps: {
      attributes: {
        class:
          "articol-continut min-h-72 px-4 py-3 text-base leading-7 outline-none md:text-sm md:leading-7",
      },
    },
    onUpdate: ({ editor }) => {
      setHtml(editor.isEmpty ? "" : editor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) {
      return;
    }
    const root = editor.view.dom;
    const form = root.closest("form");
    if (!form) {
      return;
    }
    const syncBeforeSubmit = () => {
      setHtml(editor.isEmpty ? "" : editor.getHTML());
    };
    form.addEventListener("submit", syncBeforeSubmit);
    return () => form.removeEventListener("submit", syncBeforeSubmit);
  }, [editor]);

  const insertImages = async (files: FileList | null) => {
    if (!editor || !files?.length) {
      return;
    }
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        try {
          const url = await uploadImage(file);
          editor.chain().focus().setImage({ src: url, alt: file.name.replace(/\.[^.]+$/, "") }).run();
        } catch (error) {
          onUploadError?.(error instanceof Error ? error.message : "Încărcarea a eșuat.");
        }
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const toggleHtmlView = () => {
    if (!editor) {
      return;
    }
    if (showHtml) {
      editor.commands.setContent(html, { emitUpdate: false });
      setHtml(editor.isEmpty ? "" : editor.getHTML());
    }
    setShowHtml((v) => !v);
  };

  return (
    <div
      data-slot="rich-text-editor"
      aria-invalid={invalid || undefined}
      className="rounded-lg border border-input bg-transparent transition-colors has-[.ProseMirror:focus]:border-ring has-[.ProseMirror:focus]:ring-3 has-[.ProseMirror:focus]:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30"
    >
      <input type="hidden" name={name} value={html} />
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        multiple
        className="hidden"
        onChange={(event) => void insertImages(event.target.files)}
      />

      <Toolbar
        editor={editor}
        disabled={!editor || showHtml}
        uploading={uploading}
        showHtml={showHtml}
        onToggleHtml={toggleHtmlView}
        onPickImage={() => fileInputRef.current?.click()}
      />

      {showHtml ? (
        <Textarea
          id={id}
          value={html}
          onChange={(event) => setHtml(event.target.value)}
          spellCheck={false}
          className="min-h-72 rounded-t-none border-0 font-mono text-xs leading-5 focus-visible:ring-0"
        />
      ) : (
        <EditorContent editor={editor} id={id} />
      )}
    </div>
  );
}

type ToolbarProps = {
  editor: Editor | null;
  disabled: boolean;
  uploading: boolean;
  showHtml: boolean;
  onToggleHtml: () => void;
  onPickImage: () => void;
};

function Toolbar({ editor, disabled, uploading, showHtml, onToggleHtml, onPickImage }: ToolbarProps) {
  const state = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor
        ? {
            bold: editor.isActive("bold"),
            italic: editor.isActive("italic"),
            underline: editor.isActive("underline"),
            strike: editor.isActive("strike"),
            code: editor.isActive("code"),
            h2: editor.isActive("heading", { level: 2 }),
            h3: editor.isActive("heading", { level: 3 }),
            bulletList: editor.isActive("bulletList"),
            orderedList: editor.isActive("orderedList"),
            blockquote: editor.isActive("blockquote"),
            link: editor.isActive("link"),
            canUndo: editor.can().undo(),
            canRedo: editor.can().redo(),
          }
        : null,
  });

  const setLink = () => {
    if (!editor) {
      return;
    }
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Adresa linkului (https://…)", previous ?? "https://");
    if (url === null) {
      return;
    }
    if (!url.trim()) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim(), target: "_blank" })
      .run();
  };

  const item = (
    label: string,
    Icon: React.ComponentType<{ className?: string }>,
    pressed: boolean,
    onClick: () => void,
    itemDisabled = false,
  ) => (
    <Tooltip key={label}>
      <TooltipTrigger
        render={
          <Toggle
            size="sm"
            aria-label={label}
            pressed={pressed}
            disabled={disabled || itemDisabled}
            onPressedChange={onClick}
          />
        }
      >
        <Icon />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );

  const run = (fn: (chain: ReturnType<Editor["chain"]>) => ReturnType<Editor["chain"]>) => () => {
    if (editor) {
      fn(editor.chain().focus()).run();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-input px-1.5 py-1">
      {item("Îngroșat", BoldIcon, !!state?.bold, run((c) => c.toggleBold()))}
      {item("Cursiv", ItalicIcon, !!state?.italic, run((c) => c.toggleItalic()))}
      {item("Subliniat", UnderlineIcon, !!state?.underline, run((c) => c.toggleUnderline()))}
      {item("Tăiat", StrikethroughIcon, !!state?.strike, run((c) => c.toggleStrike()))}
      {item("Cod", CodeIcon, !!state?.code, run((c) => c.toggleCode()))}
      <Separator orientation="vertical" className="mx-1 h-5!" />
      {item("Titlu H2", Heading2Icon, !!state?.h2, run((c) => c.toggleHeading({ level: 2 })))}
      {item("Titlu H3", Heading3Icon, !!state?.h3, run((c) => c.toggleHeading({ level: 3 })))}
      {item("Listă", ListIcon, !!state?.bulletList, run((c) => c.toggleBulletList()))}
      {item("Listă numerotată", ListOrderedIcon, !!state?.orderedList, run((c) => c.toggleOrderedList()))}
      {item("Citat", TextQuoteIcon, !!state?.blockquote, run((c) => c.toggleBlockquote()))}
      {item("Linie", MinusIcon, false, run((c) => c.setHorizontalRule()))}
      <Separator orientation="vertical" className="mx-1 h-5!" />
      {item(state?.link ? "Modifică linkul" : "Link", state?.link ? Link2OffIcon : Link2Icon, !!state?.link, setLink)}
      {item(uploading ? "Se încarcă…" : "Imagine", ImagePlusIcon, false, onPickImage, uploading)}
      <Separator orientation="vertical" className="mx-1 h-5!" />
      {item("Anulează", Undo2Icon, false, run((c) => c.undo()), !state?.canUndo)}
      {item("Refă", Redo2Icon, false, run((c) => c.redo()), !state?.canRedo)}

      <Button
        type="button"
        variant={showHtml ? "secondary" : "ghost"}
        size="xs"
        className="ml-auto"
        onClick={onToggleHtml}
        disabled={!editor}
      >
        {showHtml ? "Înapoi la editor" : "Vizualizare HTML"}
      </Button>
    </div>
  );
}
