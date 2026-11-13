import { type NextRequest, NextResponse } from "next/server";
import { resolvePostAuthPath } from "@/lib/member/auth";
import { resolveRequestOrigin } from "@/lib/request-origin";

export async function GET(request: NextRequest) {
  const path = await resolvePostAuthPath();
  return NextResponse.redirect(new URL(path, resolveRequestOrigin(request)));
}
