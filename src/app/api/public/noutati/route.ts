import { NextResponse } from "next/server";
import { getNoutatiEntriesPage, parseNoutatiCategorieFilter } from "@/lib/noutati-data";
import { PUBLIC_LIST_PAGE_SIZE } from "@/lib/public-list";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const offset = Number(searchParams.get("offset") ?? "0");
  const limit = Number(searchParams.get("limit") ?? String(PUBLIC_LIST_PAGE_SIZE));

  if (!Number.isFinite(offset) || offset < 0 || !Number.isFinite(limit)) {
    return NextResponse.json({ error: "Parametri invalizi." }, { status: 400 });
  }

  try {
    const categorie = parseNoutatiCategorieFilter(searchParams.get("categorie"));
    const page = await getNoutatiEntriesPage(offset, limit, categorie);
    return NextResponse.json(page);
  } catch {
    return NextResponse.json(
      { error: "Nu s-au putut încărca noutățile." },
      { status: 500 },
    );
  }
}
