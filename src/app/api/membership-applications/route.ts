import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { updateMembershipData, type MembershipApplication } from "@/lib/membership-store";
import { isListedUnit } from "@/lib/unit-catalog";
import { isSameOriginAdminRequest } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(value: unknown, status = 200) {
  const response = NextResponse.json(value, { status });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function POST(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) return json({ error: "অনুরোধটি গ্রহণ করা যায়নি।" }, 403);
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 16_000) return json({ error: "ফর্মের তথ্যের পরিমাণ বেশি।" }, 413);
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return json({ error: "ফর্মের তথ্য সঠিক নয়।" }, 400);
  }
  if (!input || typeof input !== "object") return json({ error: "ফর্মের তথ্য সঠিক নয়।" }, 400);
  const body = input as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phoneInput = typeof body.phone === "string" ? body.phone.trim() : "";
  const phone = phoneInput.replace(/[০-৯]/g, (digit) => {
    const codePoint = digit.codePointAt(0);
    return codePoint === undefined ? digit : String(codePoint - 0x09e6);
  });
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const institution = typeof body.institution === "string" ? body.institution.trim() : "";
  const unitType = typeof body.unitType === "string" ? body.unitType.trim() : "";
  const unitName = typeof body.unitName === "string" ? body.unitName.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const phoneDigitCount = phone.replace(/\D/g, "").length;
  if (name.length < 2 || name.length > 100 || !/^[+\d\s()-]{7,25}$/.test(phone) || phoneDigitCount < 10 || phoneDigitCount > 15 ||
      email.length > 150 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
      institution.length > 150 || message.length > 1000 || !isListedUnit(unitType, unitName)) {
    return json({ error: "নাম, মোবাইল নম্বর ও নির্বাচিত ইউনিট যাচাই করে আবার চেষ্টা করুন।" }, 400);
  }

  const now = new Date().toISOString();
  const application: MembershipApplication = {
    id: randomUUID(), name, phone, email, institution, unitType, unitName, message,
    status: "pending", createdAt: now, updatedAt: now,
  };
  try {
    const routed = await updateMembershipData((data) => {
      const hasActiveAdmin = data.admins.some((admin) => admin.status === "active" && admin.unitType === unitType && admin.unitName === unitName);
      if (!hasActiveAdmin) return { data, result: false };
      return { data: { ...data, applications: [application, ...data.applications] }, result: true };
    });
    if (!routed) return json({ error: "এই ইউনিটে এখনো সক্রিয় অ্যাডমিন নেই। অন্য ইউনিট বেছে নিন বা পরে আবার চেষ্টা করুন।" }, 409);
    return json({ ok: true, message: "আপনার আবেদন নির্বাচিত ইউনিটে পাঠানো হয়েছে। ইউনিট অ্যাডমিন পর্যালোচনা করবেন।" }, 201);
  } catch {
    return json({ error: "আবেদন সার্ভারে সংরক্ষণ করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।" }, 500);
  }
}
