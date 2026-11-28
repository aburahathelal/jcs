import { NextResponse, type NextRequest } from "next/server";
import { isSameOriginAdminRequest } from "@/lib/admin-auth";
import { readMembershipData, updateMembershipData } from "@/lib/membership-store";
import { getUnitAdminSession } from "@/lib/unit-admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(value: unknown, status = 200) {
  const response = NextResponse.json(value, { status });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function GET(request: NextRequest) {
  try {
    const account = await getUnitAdminSession(request);
    if (!account) return json({ error: "ইউনিট অ্যাডমিন হিসেবে লগইন করুন।" }, 401);
    const { applications } = await readMembershipData();
    return json(applications.filter((application) => application.unitType === account.unitType && application.unitName === account.unitName));
  } catch {
    return json({ error: "আবেদন তালিকা পড়া যায়নি।" }, 500);
  }
}

export async function PATCH(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) return json({ error: "অনুরোধটি গ্রহণ করা যায়নি।" }, 403);
  let account;
  try {
    account = await getUnitAdminSession(request);
  } catch {
    return json({ error: "সেশন যাচাই করা যায়নি।" }, 503);
  }
  if (!account) return json({ error: "ইউনিট অ্যাডমিন হিসেবে লগইন করুন।" }, 401);
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return json({ error: "আবেদনের অবস্থা সঠিক নয়।" }, 400);
  }
  const body = input && typeof input === "object" ? input as Record<string, unknown> : {};
  const id = typeof body.id === "string" ? body.id : "";
  const status = body.status;
  if (!id || (status !== "accepted" && status !== "rejected")) return json({ error: "আবেদনের অবস্থা সঠিক নয়।" }, 400);
  const nextStatus: "accepted" | "rejected" = status;
  try {
    const found = await updateMembershipData((data) => {
      const target = data.applications.find((application) => application.id === id && application.unitType === account.unitType && application.unitName === account.unitName);
      if (!target) return { data, result: false };
      if (target.status !== "pending") return { data, result: false };
      const applications = data.applications.map((application) => application.id === id
        ? { ...application, status: nextStatus, updatedAt: new Date().toISOString() }
        : application);
      return { data: { ...data, applications }, result: true };
    });
    return found ? json({ ok: true }) : json({ error: "অপেক্ষমাণ আবেদনটি পাওয়া যায়নি।" }, 404);
  } catch {
    return json({ error: "আবেদনের সিদ্ধান্ত সংরক্ষণ করা যায়নি।" }, 500);
  }
}
