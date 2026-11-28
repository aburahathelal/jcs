import { NextResponse, type NextRequest } from "next/server";
import { isCentralAdminSessionValid, isSameOriginAdminRequest } from "@/lib/admin-auth";
import { updateMembershipData } from "@/lib/membership-store";

export const runtime = "nodejs";

function json(value: unknown, status = 200) {
  const response = NextResponse.json(value, { status });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginAdminRequest(request)) return json({ error: "অনুরোধটি গ্রহণ করা যায়নি।" }, 403);
  if (!(await isCentralAdminSessionValid())) return json({ error: "শুধু কেন্দ্রীয় অ্যাডমিন অ্যাক্সেস পরিবর্তন করতে পারবেন।" }, 401);
  const { id } = await context.params;
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return json({ error: "অ্যাকাউন্টের অবস্থা সঠিক নয়।" }, 400);
  }
  const status = input && typeof input === "object" ? (input as Record<string, unknown>).status : null;
  if (status !== "active" && status !== "suspended") return json({ error: "অ্যাকাউন্টের অবস্থা সঠিক নয়।" }, 400);
  try {
    const found = await updateMembershipData((data) => {
      const exists = data.admins.some((admin) => admin.id === id);
      return { data: { ...data, admins: data.admins.map((admin) => admin.id === id ? { ...admin, status } : admin) }, result: exists };
    });
    return found ? json({ ok: true }) : json({ error: "অ্যাকাউন্টটি পাওয়া যায়নি।" }, 404);
  } catch {
    return json({ error: "অ্যাকাউন্টের অবস্থা সংরক্ষণ করা যায়নি।" }, 500);
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginAdminRequest(request)) return json({ error: "অনুরোধটি গ্রহণ করা যায়নি।" }, 403);
  if (!(await isCentralAdminSessionValid())) return json({ error: "শুধু কেন্দ্রীয় অ্যাডমিন অ্যাকাউন্ট মুছতে পারবেন।" }, 401);
  const { id } = await context.params;
  try {
    const found = await updateMembershipData((data) => {
      const admins = data.admins.filter((admin) => admin.id !== id);
      return { data: { ...data, admins }, result: admins.length !== data.admins.length };
    });
    return found ? json({ ok: true }) : json({ error: "অ্যাকাউন্টটি পাওয়া যায়নি।" }, 404);
  } catch {
    return json({ error: "অ্যাকাউন্টটি মুছে ফেলা যায়নি।" }, 500);
  }
}
