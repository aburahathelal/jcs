import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

const cookieName = "jcs_central_admin";
const sessionLifetimeSeconds = 8 * 60 * 60;

function sessionSecret() {
  const secret = process.env.CENTRAL_ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("Central admin session secret is not configured.");
  return secret;
}

export function isSameOriginAdminRequest(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }
  const allowedHosts = [
    request.headers.get("host"),
    request.headers.get("x-forwarded-host")?.split(",")[0].trim(),
    request.nextUrl.host,
  ].filter((host): host is string => Boolean(host));
  return ["http:", "https:"].includes(originUrl.protocol) && allowedHosts.includes(originUrl.host);
}

export function checkCentralAdminCredentials(id: string, password: string) {
  const expectedId = process.env.CENTRAL_ADMIN_ID;
  const salt = process.env.CENTRAL_ADMIN_PASSWORD_SALT;
  const hashHex = process.env.CENTRAL_ADMIN_PASSWORD_HASH;
  if (!expectedId || !salt || !hashHex || id.trim() !== expectedId) return false;
  const expectedHash = Buffer.from(hashHex, "hex");
  if (expectedHash.length !== 64) return false;
  const actualHash = scryptSync(password, salt, 64);
  return timingSafeEqual(actualHash, expectedHash);
}

export function createAdminSessionToken(id: string) {
  const expiresAt = Math.floor(Date.now() / 1000) + sessionLifetimeSeconds;
  const payload = Buffer.from(`${id}\n${expiresAt}`).toString("base64url");
  const signature = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  return { token: `${payload}.${signature}`, maxAge: sessionLifetimeSeconds };
}

export async function isCentralAdminSessionValid() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return false;
  const [payload, suppliedSignature, extra] = token.split(".");
  if (!payload || !suppliedSignature || extra) return false;
  try {
    const expectedSignature = createHmac("sha256", sessionSecret()).update(payload).digest();
    const actualSignature = Buffer.from(suppliedSignature, "base64url");
    if (actualSignature.length !== expectedSignature.length || !timingSafeEqual(actualSignature, expectedSignature)) return false;
    const [id, expires] = Buffer.from(payload, "base64url").toString("utf8").split("\n");
    return id === process.env.CENTRAL_ADMIN_ID && Number(expires) > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export const centralAdminCookie = cookieName;
