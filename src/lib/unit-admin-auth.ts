import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { readMembershipData } from "@/lib/membership-store";

export const unitAdminCookie = "jcs_unit_admin";
const lifetimeSeconds = 8 * 60 * 60;

function secret() {
  const value = process.env.CENTRAL_ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("Central admin session secret is not configured.");
  return value;
}

export function createUnitAdminToken(id: string) {
  const expiresAt = Math.floor(Date.now() / 1000) + lifetimeSeconds;
  const payload = Buffer.from(`${id}\n${expiresAt}`).toString("base64url");
  const signature = createHmac("sha256", secret()).update(payload).digest("base64url");
  return { token: `${payload}.${signature}`, maxAge: lifetimeSeconds };
}

export async function getUnitAdminSession(request: NextRequest) {
  const token = request.cookies.get(unitAdminCookie)?.value;
  if (!token) return null;
  const [payload, supplied, extra] = token.split(".");
  if (!payload || !supplied || extra) return null;
  try {
    const expected = createHmac("sha256", secret()).update(payload).digest();
    const actual = Buffer.from(supplied, "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const [id, expires] = Buffer.from(payload, "base64url").toString("utf8").split("\n");
    if (!id || Number(expires) <= Math.floor(Date.now() / 1000)) return null;
    const account = (await readMembershipData()).admins.find((item) => item.id === id && item.status === "active");
    return account ?? null;
  } catch {
    return null;
  }
}
