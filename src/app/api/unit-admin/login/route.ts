import { NextResponse, type NextRequest } from "next/server";
import { isSameOriginAdminRequest } from "@/lib/admin-auth";
import { readMembershipData, updateMembershipData, verifyUnitAdminPassword } from "@/lib/membership-store";
import { createUnitAdminToken, unitAdminCookie } from "@/lib/unit-admin-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) return NextResponse.json({ error: "অনুরোধটি গ্রহণ করা যায়নি।" }, { status: 403 });
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "লগইন তথ্য সঠিক নয়।" }, { status: 400 });
  }
  const body = input && typeof input === "object" ? input as Record<string, unknown> : {};
  const loginId = typeof body.loginId === "string" ? body.loginId.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!loginId || loginId.length > 40 || !password || password.length > 128) {
    return NextResponse.json({ error: "লগইন আইডি ও পাসওয়ার্ড দিন।" }, { status: 400 });
  }
  try {
    const account = (await readMembershipData()).admins.find((admin) => admin.loginId === loginId);
    if (!account || account.status !== "active" || !verifyUnitAdminPassword(password, account.passwordSalt, account.passwordHash)) {
      return NextResponse.json({ error: "লগইন আইডি অথবা পাসওয়ার্ড সঠিক নয়।" }, { status: 401 });
    }
    await updateMembershipData((data) => ({
      data: { ...data, admins: data.admins.map((admin) => admin.id === account.id ? { ...admin, lastActive: new Date().toISOString() } : admin) },
      result: undefined,
    }));
    const { token, maxAge } = createUnitAdminToken(account.id);
    const response = NextResponse.json({ ok: true, account: { name: account.name, unitType: account.unitType, unitName: account.unitName } });
    response.cookies.set(unitAdminCookie, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch {
    return NextResponse.json({ error: "লগইন করা যায়নি। সার্ভারের সেটআপ যাচাই করুন।" }, { status: 503 });
  }
}
