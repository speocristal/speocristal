import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

/**
 * Servește `assets/media/*` (poster + video hero).
 *
 * Fișierele din `public/` sunt servite direct de serverul Hostinger, FĂRĂ să treacă
 * prin Next, deci `headers()` din next.config nu se aplică și răspunsul nu are
 * `Cache-Control` (Lighthouse: „Use efficient cache lifetimes”). Prin acest handler
 * primesc cache imutabil (URL-urile au `?v=` în `lib/home-hero-media.ts`), ETag și
 * Range (necesar pentru video, mai ales pe iOS/Safari).
 */
const MEDIA_DIR = path.join(process.cwd(), "assets", "media");

const CONTENT_TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
};

const CACHE_CONTROL = "public, max-age=31536000, immutable";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const contentType = CONTENT_TYPES[path.extname(file).toLowerCase()];

  // Doar nume simple de fișier, cu extensie permisă (fără traversare de directoare).
  if (!contentType || file !== path.basename(file)) {
    return new Response("Not found", { status: 404 });
  }

  const filePath = path.join(MEDIA_DIR, file);
  let info;
  try {
    info = await stat(filePath);
  } catch {
    return new Response("Not found", { status: 404 });
  }
  if (!info.isFile()) {
    return new Response("Not found", { status: 404 });
  }

  const size = info.size;
  const etag = `"${size.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}"`;
  const baseHeaders: Record<string, string> = {
    "Content-Type": contentType,
    "Cache-Control": CACHE_CONTROL,
    "Accept-Ranges": "bytes",
    ETag: etag,
    "Last-Modified": info.mtime.toUTCString(),
  };

  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers: baseHeaders });
  }

  const range = request.headers.get("range");
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (match && (match[1] || match[2])) {
      let start: number;
      let end: number;
      if (match[1] === "") {
        // bytes=-N → ultimii N octeți
        start = Math.max(size - Number(match[2]), 0);
        end = size - 1;
      } else {
        start = Number(match[1]);
        end = match[2] === "" ? size - 1 : Math.min(Number(match[2]), size - 1);
      }

      if (start > end || start >= size) {
        return new Response(null, {
          status: 416,
          headers: { ...baseHeaders, "Content-Range": `bytes */${size}` },
        });
      }

      return new Response(
        Readable.toWeb(createReadStream(filePath, { start, end })) as ReadableStream,
        {
          status: 206,
          headers: {
            ...baseHeaders,
            "Content-Length": String(end - start + 1),
            "Content-Range": `bytes ${start}-${end}/${size}`,
          },
        },
      );
    }
  }

  return new Response(
    Readable.toWeb(createReadStream(filePath)) as ReadableStream,
    { status: 200, headers: { ...baseHeaders, "Content-Length": String(size) } },
  );
}
