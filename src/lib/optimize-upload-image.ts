import "server-only";

import sharp from "sharp";

export const UPLOAD_IMAGE_MAX_WIDTH = 1920;
export const UPLOAD_WEBP_QUALITY = 80;

/** Convertește la WebP (max lățime) sau păstrează GIF animat nemodificat. */
export async function optimizeUploadImage(
  input: Uint8Array,
  mimeType: string,
): Promise<{ data: Uint8Array; contentType: string; extension: "webp" | "gif" }> {
  if (mimeType === "image/gif") {
    return { data: input, contentType: mimeType, extension: "gif" };
  }

  let pipeline = sharp(Buffer.from(input), { animated: false }).rotate();

  const meta = await pipeline.metadata();
  if (meta.width && meta.width > UPLOAD_IMAGE_MAX_WIDTH) {
    pipeline = pipeline.resize({
      width: UPLOAD_IMAGE_MAX_WIDTH,
      withoutEnlargement: true,
    });
  }

  const buffer = await pipeline.webp({ quality: UPLOAD_WEBP_QUALITY }).toBuffer();
  return {
    data: new Uint8Array(buffer),
    contentType: "image/webp",
    extension: "webp",
  };
}

export function uploadObjectKeyWithExtension(objectKey: string, extension: "webp" | "gif") {
  if (extension === "gif") {
    return objectKey.replace(/\.[a-z0-9]+$/i, ".gif");
  }
  return objectKey.replace(/\.[a-z0-9]+$/i, ".webp");
}
