import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { buildRaportTuraDocx } from "@/lib/rapoarte-tura-export-docx";
import { buildRaportTuraExportPayload } from "@/lib/rapoarte-tura-export-data";
import { buildRaportTuraPdf } from "@/lib/rapoarte-tura-export-pdf";
import { getPesteriClubForRaport } from "@/lib/rapoarte-tura-pesteri-club-data";
import { getMembriForAdmin } from "@/lib/member/data";
import { buildMembruProfileLookups } from "@/lib/member/profile-lookup";
import { getRaportTuraCompletari } from "@/lib/rapoarte-tura-completari-data";
import { getRaportTuraEntryById } from "@/lib/rapoarte-tura-data";

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

type ExportFormat = "pdf" | "docx";

function parseFormat(value: string | null): ExportFormat | null {
  if (value === "pdf" || value === "docx") {
    return value;
  }
  return null;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session?.isAdmin) {
    return NextResponse.json({ error: "Neautorizat." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const format = parseFormat(searchParams.get("format"));
  if (!format) {
    return NextResponse.json(
      { error: "Parametrul format trebuie să fie pdf sau docx." },
      { status: 400 },
    );
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "Id invalid." }, { status: 400 });
  }

  const [entry, pesteriClub, completari, membri] = await Promise.all([
    getRaportTuraEntryById(id),
    getPesteriClubForRaport(id),
    getRaportTuraCompletari(id),
    getMembriForAdmin(),
  ]);

  if (!entry) {
    return NextResponse.json({ error: "Raportul nu a fost găsit." }, { status: 404 });
  }

  const payload = buildRaportTuraExportPayload(
    entry,
    pesteriClub,
    completari,
    buildMembruProfileLookups(membri),
  );

  try {
    if (format === "docx") {
      const buffer = await buildRaportTuraDocx(payload);
      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "Content-Disposition": `attachment; filename="${payload.filenameBase}.docx"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const buffer = await buildRaportTuraPdf(payload);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${payload.filenameBase}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Nu s-a putut genera fișierul.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
