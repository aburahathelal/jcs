import { NextResponse, type NextRequest } from "next/server";
import { getUnitAdminSession } from "@/lib/unit-admin-auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const account = await getUnitAdminSession(request);
    if (!account) return NextResponse.json({ error: "ইউনিট অ্যাডমিন হিসেবে লগইন করুন।" }, { status: 401, headers: { "Cache-Control": "no-store" } });
    return NextResponse.json({ name: account.name, unitType: account.unitType, unitName: account.unitName, position: account.position }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "সেশন যাচাই করা যায়নি।" }, { status: 503 });
  }
}
