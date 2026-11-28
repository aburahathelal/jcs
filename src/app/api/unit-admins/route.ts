import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { isCentralAdminSessionValid, isSameOriginAdminRequest } from "@/lib/admin-auth";
import { hashUnitAdminPassword, publicUnitAdmin, readMembershipData, updateMembershipData, type UnitAdminAccount } from "@/lib/membership-store";
import { isListedUnit } from "@/lib/unit-catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(value: unknown, status = 200) {
  const response = NextResponse.json(value, { status });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function GET() {
  if (!(await isCentralAdminSessionValid())) return json({ error: "শুধু কেন্দ্রীয় অ্যাডমিন এই তথ্য দেখতে পারবেন।" }, 401);
  try {
    const { admins } = await readMembershipData();
    return json(admins.map(publicUnitAdmin));
  } catch {
    return json({ error: "ইউনিট অ্যাডমিনের তথ্য পড়া যায়নি।" }, 500);
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) return json({ error: "অনুরোধটি গ্রহণ করা যায়নি।" }, 403);
  if (!(await isCentralAdminSessionValid())) return json({ error: "শুধু কেন্দ্রীয় অ্যাডমিন অ্যাকাউন্ট তৈরি করতে পারবেন।" }, 401);
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return json({ error: "অ্যাকাউন্টের তথ্য সঠিক নয়।" }, 400);
  }
  if (!input || typeof input !== "object") return json({ error: "অ্যাকাউন্টের তথ্য সঠিক নয়।" }, 400);
  const body = input as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const loginId = typeof body.loginId === "string" ? body.loginId.trim().toLowerCase() : "";
  const position = typeof body.position === "string" ? body.position.trim() : "";
  const unitType = typeof body.unitType === "string" ? body.unitType.trim() : "";
  const unitName = typeof body.unitName === "string" ? body.unitName.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (name.length < 2 || name.length > 100 || !/^[a-z0-9._-]{3,40}$/.test(loginId) ||
      position.length < 2 || position.length > 60 || password.length < 10 || password.length > 128 ||
      !isListedUnit(unitType, unitName)) {
    return json({ error: "সব তথ্য পূরণ করুন। লগইন আইডি ৩-৪০টি ইংরেজি অক্ষর/সংখ্যার হতে হবে, পাসওয়ার্ড কমপক্ষে ১০ অক্ষর এবং ইউনিট তালিকাভুক্ত হতে হবে।" }, 400);
  }
  const passwordRecord = hashUnitAdminPassword(password);
  const account: UnitAdminAccount = {
    id: randomUUID(), name, loginId, position, unitType, unitName, status: "active",
    passwordSalt: passwordRecord.salt, passwordHash: passwordRecord.hash, lastActive: "",
  };
  try {
    const created = await updateMembershipData((data) => {
      if (data.admins.some((admin) => admin.loginId === loginId)) {
        return { data, result: null };
      }
      return { data: { ...data, admins: [account, ...data.admins] }, result: account };
    });
    if (!created) return json({ error: "এই লগইন আইডি আগে থেকেই ব্যবহৃত হচ্ছে।" }, 409);
    return json(publicUnitAdmin(created), 201);
  } catch {
    return json({ error: "অ্যাকাউন্ট সার্ভারে সংরক্ষণ করা যায়নি।" }, 500);
  }
}
