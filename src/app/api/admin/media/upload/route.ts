import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { getMemberByEmail } from "@/lib/member/auth";
import { isR2MediaConfigured } from "@/lib/media-storage";
import {
  optimizeProfileAvatarImage,
  optimizeUploadImage,
  uploadObjectKeyWithExtension,
} from "@/lib/optimize-upload-image";
import { assertValidObjectKey, putPublicImageObject } from "@/lib/r2-server";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_PDF_BYTES = 15 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const ALLOWED_PDF_TYPES = new Set(["application/pdf"]);

function isOwnAvatarKey(key: string, userId: string) {
  const prefix = `avatars/${userId}/`;
  return key.startsWith(prefix) && key.length > prefix.length;
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Neautorizat." }, { status: 401 });
  }

  if (!isR2MediaConfigured()) {
    return NextResponse.json(
      {
        error:
          "Media R2 nu este configurat. Setează NEXT_PUBLIC_MEDIA_URL și variabilele R2_* pe server.",
      },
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

  let rawKey: string;
  try {
    rawKey = assertValidObjectKey(keyRaw);
  } catch {
    return NextResponse.json({ error: "Cheie fișier invalidă." }, { status: 400 });
  }

  const avatarUpload = isOwnAvatarKey(rawKey, session.userId);

  if (!session.isAdmin && !avatarUpload) {
    return NextResponse.json({ error: "Neautorizat." }, { status: 401 });
  }

  if (avatarUpload && !session.isAdmin) {
    const member = await getMemberByEmail(session.email);
    if (!member || member.status !== "approved") {
      return NextResponse.json({ error: "Neautorizat." }, { status: 403 });
    }
  }

  const pesteraClubDoc =
    session.isAdmin && rawKey.startsWith("pesteri-club/") && ALLOWED_PDF_TYPES.has(file.type);

  if (!ALLOWED_IMAGE_TYPES.has(file.type) && !pesteraClubDoc) {
    return NextResponse.json({ error: "Tip de fișier nepermis." }, { status: 400 });
  }

  if (pesteraClubDoc) {
    if (file.size > MAX_PDF_BYTES) {
      return NextResponse.json({ error: "PDF-ul depășește 15 MB." }, { status: 400 });
    }
    try {
      const input = new Uint8Array(await file.arrayBuffer());
      const objectKey = rawKey.toLowerCase().endsWith(".pdf") ? rawKey : `${rawKey}.pdf`;
      const url = await putPublicImageObject(objectKey, input, "application/pdf");
      return NextResponse.json({ url });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Eroare la upload.";
      return NextResponse.json({ error: message }, { status: 400 });
    }
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Fișierul depășește 10 MB." }, { status: 400 });
  }

  try {
    const input = new Uint8Array(await file.arrayBuffer());
    const optimized = avatarUpload
      ? await optimizeProfileAvatarImage(input, file.type)
      : await optimizeUploadImage(input, file.type);
    const objectKey = uploadObjectKeyWithExtension(rawKey, optimized.extension);

    const url = await putPublicImageObject(objectKey, optimized.data, optimized.contentType, {
      cacheControl: avatarUpload
        ? "public, max-age=86400"
        : "public, max-age=31536000, immutable",
    });

    return NextResponse.json({ url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Eroare la upload.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
