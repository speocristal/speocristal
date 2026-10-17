import "server-only";

import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { buildMediaPublicUrl, getR2S3ApiEndpoint, isR2MediaConfigured } from "@/lib/media-storage";
import { assertValidObjectKey } from "@/lib/media-object-key";

export { assertValidObjectKey };

let client: S3Client | null = null;

function getR2Client() {
  if (!client) {
    const endpoint = getR2S3ApiEndpoint();
    if (!endpoint) {
      throw new Error("R2_S3_API_ENDPOINT lipsește.");
    }
    client = new S3Client({
      region: process.env.R2_REGION!.trim(),
      endpoint,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!.trim(),
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!.trim(),
      },
    });
  }
  return client;
}

export async function putPublicImageObject(
  key: string,
  body: Uint8Array,
  contentType: string,
  options?: { cacheControl?: string },
): Promise<string> {
  if (!isR2MediaConfigured()) {
    throw new Error("R2 nu este configurat (variabile R2_* lipsă).");
  }

  const objectKey = assertValidObjectKey(key);
  const bucket = process.env.R2_BUCKET_NAME!.trim();

  await getR2Client().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      Body: body,
      ContentType: contentType,
      CacheControl: options?.cacheControl ?? "public, max-age=31536000, immutable",
    }),
  );

  return buildMediaPublicUrl(objectKey);
}
