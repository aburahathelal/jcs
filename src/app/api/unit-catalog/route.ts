import { NextResponse } from "next/server";
import { unitCatalog } from "@/lib/unit-catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  const response = NextResponse.json(unitCatalog);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
