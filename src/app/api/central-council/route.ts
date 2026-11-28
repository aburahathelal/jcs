import { NextResponse, type NextRequest } from "next/server";
import { isCentralAdminSessionValid, isSameOriginAdminRequest } from "@/lib/admin-auth";
import { readCentralLeaders, updateCentralLeaders, type CentralLeader } from "@/lib/central-council-store";
import { canonicalCouncilPosition } from "@/lib/central-council-positions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const maxRequestLength = 1_500_000;
const maxPhotoLength = 1_200_000;

function json(value: unknown, status = 200) {
  const response = NextResponse.json(value, { status });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

function parseLeader(value: unknown): Omit<CentralLeader, "id"> | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (typeof record.position !== "string" || record.position.trim().length > 100 ||
      typeof record.name !== "string" || record.name.trim().length > 120 ||
      typeof record.committeeName !== "string" || record.committeeName.trim().length > 120 ||
      typeof record.phone !== "string" || record.phone.trim().length > 40 ||
      typeof record.responsibility !== "string" || record.responsibility.trim().length > 200 ||
      typeof record.photo !== "string" || record.photo.length > maxPhotoLength ||
      (record.photo && !/^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(record.photo))) return null;
  return {
    position: canonicalCouncilPosition(record.position),
    name: record.name.trim(),
    committeeName: record.committeeName.trim(),
    phone: record.phone.trim(),
    responsibility: record.responsibility.trim(),
    photo: record.photo,
  };
}

export async function GET() {
  try {
    return json(await readCentralLeaders());
  } catch {
    return json({ error: "কেন্দ্রীয় সংসদের তথ্য পড়া যায়নি।" }, 500);
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) return json({ error: "অনুরোধটি গ্রহণ করা যায়নি।" }, 403);
  if (!(await isCentralAdminSessionValid())) return json({ error: "শুধু কেন্দ্রীয় অ্যাডমিন তথ্য যোগ করতে পারবেন।" }, 401);
  const input = await readInput(request);
  if (input instanceof NextResponse) return input;
  const record = parseLeader(input);
  if (!record || !record.position && !record.name && !record.phone && !record.committeeName && !record.responsibility && !record.photo) {
    return json({ error: "সদস্যের তথ্য সঠিক নয়; অন্তত পদবি, নাম, ছবি বা নম্বর দিন।" }, 400);
  }
  try {
    const leader = await updateCentralLeaders((leaders) => {
      const created = { id: leaders.reduce((highest, item) => Math.max(highest, item.id), 0) + 1, ...record };
      return { leaders: [...leaders, created], result: created };
    });
    return json(leader, 201);
  } catch {
    return json({ error: "কেন্দ্রীয় সংসদের তথ্য সংরক্ষণ করা যায়নি।" }, 500);
  }
}

export async function PATCH(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) return json({ error: "অনুরোধটি গ্রহণ করা যায়নি।" }, 403);
  if (!(await isCentralAdminSessionValid())) return json({ error: "শুধু কেন্দ্রীয় অ্যাডমিন তথ্য সম্পাদনা করতে পারবেন।" }, 401);
  const input = await readInput(request);
  if (input instanceof NextResponse) return input;
  if (!input || typeof input !== "object") return json({ error: "সদস্যের তথ্য সঠিক নয়।" }, 400);
  const body = input as Record<string, unknown>;
  const id = typeof body.id === "number" && Number.isSafeInteger(body.id) ? body.id : 0;
  const record = parseLeader(body);
  if (!id || !record) return json({ error: "সদস্যের তথ্য সঠিক নয়।" }, 400);
  try {
    const updated = await updateCentralLeaders((leaders) => {
      const found = leaders.some((leader) => leader.id === id);
      const next = record.position || record.name || record.phone || record.committeeName || record.responsibility || record.photo
        ? leaders.map((leader) => leader.id === id ? { id, ...record } : leader)
        : leaders.filter((leader) => leader.id !== id);
      return { leaders: next, result: found };
    });
    return updated ? json({ ok: true }) : json({ error: "সংসদ সদস্যের তথ্য পাওয়া যায়নি।" }, 404);
  } catch {
    return json({ error: "কেন্দ্রীয় সংসদের তথ্য সংরক্ষণ করা যায়নি।" }, 500);
  }
}

export async function DELETE(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) return json({ error: "অনুরোধটি গ্রহণ করা যায়নি।" }, 403);
  if (!(await isCentralAdminSessionValid())) return json({ error: "শুধু কেন্দ্রীয় অ্যাডমিন তথ্য মুছতে পারবেন।" }, 401);
  const input = await readInput(request);
  if (input instanceof NextResponse) return input;
  const id = input && typeof input === "object" && typeof (input as Record<string, unknown>).id === "number"
    ? (input as Record<string, number>).id
    : 0;
  if (!Number.isSafeInteger(id) || id < 1) return json({ error: "সদস্যের তথ্য সঠিক নয়।" }, 400);
  try {
    const removed = await updateCentralLeaders((leaders) => {
      const next = leaders.filter((leader) => leader.id !== id);
      return { leaders: next, result: next.length !== leaders.length };
    });
    return removed ? json({ ok: true }) : json({ error: "সংসদ সদস্যের তথ্য পাওয়া যায়নি।" }, 404);
  } catch {
    return json({ error: "কেন্দ্রীয় সংসদের তথ্য মুছে ফেলা যায়নি।" }, 500);
  }
}

async function readInput(request: NextRequest): Promise<unknown | NextResponse> {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > maxRequestLength) return json({ error: "ছবির ফাইল সাইজ বেশি। ছোট ছবি আপলোড করে আবার চেষ্টা করুন।" }, 413);
  try {
    const text = await request.text();
    if (text.length > maxRequestLength) return json({ error: "ছবির ফাইল সাইজ বেশি। ছোট ছবি আপলোড করে আবার চেষ্টা করুন।" }, 413);
    return JSON.parse(text);
  } catch {
    return json({ error: "সদস্যের তথ্য সঠিক নয়।" }, 400);
  }
}
