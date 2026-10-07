import "server-only";

import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { buildMediaPublicUrl, isS3MediaConfigured } from "@/lib/media-storage";

let client: S3Client | null = null;

function getS3Client() {
  if (!client) {
    client = new S3Client({
      region: process.env.AWS_REGION!.trim(),
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!.trim(),
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!.trim(),
      },
    });
  }
  return client;
}

const OBJECT_KEY_RE = /^[a-z0-9][a-z0-9/._-]*[a-z0-9]$|^[a-z0-9]+$/i;

export function assertValidObjectKey(key: string) {
  const normalized = key.replace(/^\/+/, "").replace(/\/+/g, "/");
  if (
    !normalized ||
    normalized.length > 512 ||
    normalized.includes("..") ||
    !OBJECT_KEY_RE.test(normalized)
  ) {
    throw new Error("Cheie fișier invalidă.");
  }
  return normalized;
}

export async function putPublicImageObject(
  key: string,
  body: Uint8Array,
  contentType: string,
): Promise<string> {
  if (!isS3MediaConfigured()) {
    throw new Error("S3 nu este configurat (variabile AWS lipsă).");
  }

  const objectKey = assertValidObjectKey(key);
  const bucket = process.env.AWS_S3_BUCKET_NAME!.trim();

  await getS3Client().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );

  return buildMediaPublicUrl(objectKey);
}
