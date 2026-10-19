import { readFileSync } from "node:fs";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import sharp from "sharp";

const UPLOAD_IMAGE_MAX_WIDTH = 1920;
const UPLOAD_WEBP_QUALITY = 80;

function getR2Client() {
  const endpoint = process.env.R2_S3_API_ENDPOINT?.trim();
  const region = process.env.R2_REGION?.trim() ?? "auto";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error("Variabile R2_* lipsesc din .env");
  }
  return new S3Client({
    region,
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  });
}

function publicMediaUrl(objectKey: string): string {
  const base = process.env.NEXT_PUBLIC_MEDIA_URL?.trim().replace(/\/$/, "");
  if (!base) {
    throw new Error("NEXT_PUBLIC_MEDIA_URL lipsește");
  }
  return `${base}/${objectKey.replace(/^\//, "")}`;
}

async function optimizeImage(input: Uint8Array, mimeType: string) {
  if (mimeType === "image/gif") {
    return { data: input, contentType: mimeType, extension: "gif" as const };
  }
  const data = await sharp(Buffer.from(input), { animated: false })
    .rotate()
    .resize({ width: UPLOAD_IMAGE_MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: UPLOAD_WEBP_QUALITY })
    .toBuffer();
  return { data: new Uint8Array(data), contentType: "image/webp", extension: "webp" as const };
}

export async function uploadLocalImageFile(
  filePath: string,
  mimeType: string,
  objectKeyBase: string,
): Promise<string> {
  const bucket = process.env.R2_BUCKET_NAME?.trim();
  if (!bucket) {
    throw new Error("R2_BUCKET_NAME lipsește");
  }
  const input = readFileSync(filePath);
  const optimized = await optimizeImage(new Uint8Array(input), mimeType);
  const key = objectKeyBase.replace(/\.[a-z0-9]+$/i, `.${optimized.extension}`);

  await getR2Client().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: optimized.data,
      ContentType: optimized.contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );

  return publicMediaUrl(key);
}
