"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImagePlusIcon, Loader2Icon, Trash2Icon } from "lucide-react";
import { updateOwnAvatar } from "@/app/admin/actions";
import { UserAvatar } from "@/app/admin/_components/UserAvatar";
import { uploadProfileAvatar } from "@/app/admin/_lib/upload-profile-avatar";
import { ACCEPTED_IMAGE_TYPES } from "@/app/admin/_lib/upload-admin-media";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import { Button } from "@/components/admin-ui/button";
import type { ProfileAvatarSource } from "@/lib/account/avatar";
import { PROFILE_AVATAR_MAX_PX } from "@/lib/media/profile-avatar";

type UserProfileAvatarFormProps = ProfileAvatarSource & {
  userId: string;
  canEdit: boolean;
};

export function UserProfileAvatarForm({
  userId,
  canEdit,
  ...source
}: UserProfileAvatarFormProps) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(source.avatarUrl?.trim() || null);

  useEffect(() => {
    setAvatarUrl(source.avatarUrl?.trim() || null);
  }, [source.avatarUrl]);

  const busy = pending || uploading;

  const saveUrl = (url: string | null) => {
    startTransition(async () => {
      const result = await updateOwnAvatar(url);
      if (result?.error) {
        toast({ title: result.error, variant: "error" });
        return;
      }
      setAvatarUrl(url);
      toast({ title: url ? "Imagine de profil salvată." : "Imagine de profil ștearsă.", variant: "success" });
      router.refresh();
    });
  };

  const onPick = async (file: File | undefined) => {
    if (!file || !canEdit) {
      return;
    }
    setUploading(true);
    try {
      const url = await uploadProfileAvatar(file, userId);
      saveUrl(url);
    } catch (error) {
      toast({
        title: "Nu s-a putut încărca imaginea",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <UserAvatar {...source} avatarUrl={avatarUrl} size="lg" />
        {canEdit ? (
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED_IMAGE_TYPES}
              className="sr-only"
              disabled={busy}
              onChange={(e) => void onPick(e.target.files?.[0])}
            />
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? <Loader2Icon className="animate-spin" /> : <ImagePlusIcon />}
              {avatarUrl ? "Schimbă imaginea" : "Încarcă imagine"}
            </Button>
            {avatarUrl ? (
              <Button type="button" variant="ghost" disabled={busy} onClick={() => saveUrl(null)}>
                <Trash2Icon />
                Elimină
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
      <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
        JPG, PNG, WebP, GIF sau AVIF — max. 10 MB. La salvare, imaginea e redimensionată la{" "}
        {PROFILE_AVATAR_MAX_PX}×{PROFILE_AVATAR_MAX_PX} px (WebP). Fără imagine, avatarul afișează
        inițialele tale.
      </p>
    </div>
  );
}
