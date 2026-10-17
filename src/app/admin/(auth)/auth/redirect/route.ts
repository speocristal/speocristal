import { NextResponse } from "next/server";
import { resolvePostAuthPath } from "@/lib/member/auth";

export async function GET(request: Request) {
  const path = await resolvePostAuthPath();
  return NextResponse.redirect(new URL(path, request.url));
}
