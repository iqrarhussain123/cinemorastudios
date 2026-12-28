import type { NextRequest } from "next/server";
import { apply } from "@/lib/booking/apply";
import { GHL_WEBHOOK_URL } from "@/lib/ghostwriting-for-linkedin/config";

export const runtime = "nodejs";
export function POST(request: NextRequest) {
  return apply(request, "ghostwriting", GHL_WEBHOOK_URL);
}
