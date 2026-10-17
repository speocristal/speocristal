import "server-only";

import sharp from "sharp";
import {
  PROFILE_AVATAR_MAX_PX,
  PROFILE_AVATAR_WEBP_QUALITY,
} from "@/lib/media/profile-avatar";

export const UPLOAD_IMAGE_MAX_WIDTH = 1920;
export const UPLOAD_WEBP_QUALITY = 80;

export { PROFILE_AVATAR_MAX_PX, PROFILE_AVATAR_WEBP_QUALITY } from "@/lib/media/profile-avatar";

export type OptimizeUploadImageOptions = {
  maxWidth?: number;
  maxHeight?: number;
  webpQuality?: number;
  /** Decupare centrată pătrată (profil). */
  squareCover?: boolean;
  /** GIF → primul cadru WebP (profil). */
  staticOnly?: boolean;
};

/** Convertește la WebP (max lățime) sau păstrează GIF animat nemodificat. */
export async function optimizeUploadImage(
  input: Uint8Array,
  mimeType: string,
  options?: OptimizeUploadImageOptions,
): Promise<{ data: Uint8Array; contentType: string; extension: "webp" | "gif" }> {
  const staticOnly = options?.staticOnly ?? false;
  if (mimeType === "image/gif" && !staticOnly) {
    return { data: input, contentType: mimeType, extension: "gif" };
  }

  const maxWidth = options?.maxWidth ?? UPLOAD_IMAGE_MAX_WIDTH;
  const maxHeight = options?.maxHeight ?? maxWidth;
  const quality = options?.webpQuality ?? UPLOAD_WEBP_QUALITY;

  let pipeline = sharp(Buffer.from(input), { animated: false }).rotate();

  if (options?.squareCover) {
    pipeline = pipeline.resize(maxWidth, maxHeight, {
      fit: "cover",
      position: "centre",
      withoutEnlargement: true,
    });
  } else {
    const meta = await pipeline.metadata();
    if (meta.width && meta.width > maxWidth) {
      pipeline = pipeline.resize({
        width: maxWidth,
        withoutEnlargement: true,
      });
    }
  }

  const buffer = await pipeline.webp({ quality }).toBuffer();
  return {
    data: new Uint8Array(buffer),
    contentType: "image/webp",
    extension: "webp",
  };
}

export function optimizeProfileAvatarImage(input: Uint8Array, mimeType: string) {
  return optimizeUploadImage(input, mimeType, {
    maxWidth: PROFILE_AVATAR_MAX_PX,
    maxHeight: PROFILE_AVATAR_MAX_PX,
    webpQuality: PROFILE_AVATAR_WEBP_QUALITY,
    squareCover: true,
    staticOnly: true,
  });
}

export function uploadObjectKeyWithExtension(objectKey: string, extension: "webp" | "gif") {
  if (extension === "gif") {
    return objectKey.replace(/\.[a-z0-9]+$/i, ".gif");
  }
  return objectKey.replace(/\.[a-z0-9]+$/i, ".webp");
}
