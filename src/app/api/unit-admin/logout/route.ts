import { NextResponse, type NextRequest } from "next/server";
import { isSameOriginAdminRequest } from "@/lib/admin-auth";
import { unitAdminCookie } from "@/lib/unit-admin-auth";

export async function POST(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) return NextResponse.json({ error: "অনুরোধটি গ্রহণ করা যায়নি।" }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(unitAdminCookie, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
