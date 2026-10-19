import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { isPublicMediaImageUrl } from "@/lib/media-storage";

function filenameFromUrl(raw: string) {
  try {
    const segment = new URL(raw).pathname.split("/").pop();
    if (segment) {
      return decodeURIComponent(segment).replace(/[^\w.\-()+ ]/g, "_");
    }
  } catch {
    // ignore
  }
  return "download";
}

/** Descărcare fișier de pe domeniul media (R2) — forțează attachment. */
export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session?.isAdmin) {
    return NextResponse.json({ error: "Neautorizat." }, { status: 401 });
  }

  const fileUrl = new URL(request.url).searchParams.get("url")?.trim();
  if (!fileUrl || !isPublicMediaImageUrl(fileUrl)) {
    return NextResponse.json({ error: "URL invalid." }, { status: 400 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(fileUrl);
  } catch {
    return NextResponse.json({ error: "Nu s-a putut prelua fișierul." }, { status: 502 });
  }

  if (!upstream.ok) {
    return NextResponse.json({ error: "Fișier indisponibil." }, { status: upstream.status });
  }

  const body = await upstream.arrayBuffer();
  const contentType = upstream.headers.get("content-type") ?? "application/octet-stream";
  const filename = filenameFromUrl(fileUrl);

  return new NextResponse(body, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
