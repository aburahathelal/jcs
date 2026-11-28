import { NextResponse, type NextRequest } from "next/server";
import { checkCentralAdminCredentials, centralAdminCookie, createAdminSessionToken, isSameOriginAdminRequest } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) return NextResponse.json({ error: "অনুরোধটি গ্রহণ করা যায়নি।" }, { status: 403 });

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "লগইন তথ্য সঠিক নয়।" }, { status: 400 });
  }
  if (!input || typeof input !== "object") return NextResponse.json({ error: "লগইন তথ্য সঠিক নয়।" }, { status: 400 });
  const { id, password } = input as Record<string, unknown>;
  if (typeof id !== "string" || typeof password !== "string" || id.length > 100 || password.length > 200) {
    return NextResponse.json({ error: "লগইন তথ্য সঠিক নয়।" }, { status: 400 });
  }
  if (!process.env.CENTRAL_ADMIN_SESSION_SECRET || !process.env.CENTRAL_ADMIN_ID || !process.env.CENTRAL_ADMIN_PASSWORD_HASH) {
    return NextResponse.json({ error: "কেন্দ্রীয় অ্যাডমিন login configuration করা হয়নি।" }, { status: 503 });
  }
  if (!checkCentralAdminCredentials(id, password)) return NextResponse.json({ error: "ID অথবা পাসওয়ার্ড সঠিক নয়।" }, { status: 401 });

  try {
    const { token, maxAge } = createAdminSessionToken(id.trim());
    const response = NextResponse.json({ ok: true });
    response.cookies.set(centralAdminCookie, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge,
    });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch {
    return NextResponse.json({ error: "নিরাপদ login session তৈরি করা যায়নি।" }, { status: 503 });
  }
}
