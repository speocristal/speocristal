import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { isS3MediaConfigured } from "@/lib/media-storage";
import { assertValidObjectKey, putPublicImageObject } from "@/lib/s3-server";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session?.isAdmin) {
    return NextResponse.json({ error: "Neautorizat." }, { status: 401 });
  }

  if (!isS3MediaConfigured()) {
    return NextResponse.json(
      { error: "S3 nu este configurat pe server (variabile AWS)." },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Formular invalid." }, { status: 400 });
  }

  const file = formData.get("file");
  const keyRaw = formData.get("key");

  if (!(file instanceof File) || typeof keyRaw !== "string") {
    return NextResponse.json({ error: "Lipsește fișierul sau calea." }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json({ error: "Tip de fișier nepermis." }, { status: 400 });
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Fișierul depășește 10 MB." }, { status: 400 });
  }

  try {
    const key = assertValidObjectKey(keyRaw);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const url = await putPublicImageObject(key, bytes, file.type);
    return NextResponse.json({ url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Eroare la upload.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
