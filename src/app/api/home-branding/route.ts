import { NextResponse, type NextRequest } from "next/server";
import { isCentralAdminSessionValid, isSameOriginAdminRequest } from "@/lib/admin-auth";
import { readHomeBranding, writeHomeBranding, type HomeBranding } from "@/lib/home-branding";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const maxPayloadLength = 5 * 1024 * 1024;

function validImageSource(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value === "") return true;
  if (value.length > 900_000) return false;
  if (/^https:\/\/[^\s]+$/i.test(value)) return value.length <= 2048;
  return /^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}

function validBranding(value: unknown): value is HomeBranding {
  if (!value || typeof value !== "object") return false;
  const branding = value as Record<string, unknown>;
  if (!validImageSource(branding.logoImage) || !validImageSource(branding.markImage) || !branding.iconImages || typeof branding.iconImages !== "object" || Array.isArray(branding.iconImages)) {
    return false;
  }
  const icons = Object.entries(branding.iconImages);
  return icons.length <= 300 &&
    icons.every(([key, image]) => key.length <= 300 && validImageSource(image)) &&
    JSON.stringify(branding).length <= maxPayloadLength;
}

function noCacheJson(value: unknown, status = 200) {
  const response = NextResponse.json(value, { status });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function GET() {
  try {
    return noCacheJson(await readHomeBranding());
  } catch {
    return noCacheJson({ error: "লোগো ও আইকনের সংরক্ষিত তথ্য পড়া যায়নি।" }, 500);
  }
}

export async function PUT(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) return noCacheJson({ error: "অনুরোধটি গ্রহণ করা যায়নি।" }, 403);
  if (!(await isCentralAdminSessionValid())) return noCacheJson({ error: "শুধু কেন্দ্রীয় অ্যাডমিন এই পরিবর্তন করতে পারবেন।" }, 401);
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > maxPayloadLength) return noCacheJson({ error: "লোগো ও আইকনের মোট ফাইল সাইজ বেশি।" }, 413);

  let input: unknown;
  try {
    const body = await request.text();
    if (body.length > maxPayloadLength) return noCacheJson({ error: "লোগো ও আইকনের মোট ফাইল সাইজ বেশি।" }, 413);
    input = JSON.parse(body);
  } catch {
    return noCacheJson({ error: "লোগো বা আইকনের তথ্য সঠিক নয়।" }, 400);
  }
  if (!validBranding(input)) return noCacheJson({ error: "লোগো বা আইকনের তথ্য সঠিক নয় বা ফাইল সাইজ বেশি।" }, 400);

  try {
    await writeHomeBranding(input);
    return noCacheJson({ ok: true });
  } catch {
    return noCacheJson({ error: "সার্ভারে লোগো ও আইকন সংরক্ষণ করা যায়নি।" }, 500);
  }
}
