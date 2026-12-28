import type { NextRequest } from "next/server";
import { apply } from "@/lib/booking/apply";
import { GHL_WEBHOOK_URL } from "@/lib/podcast-distribution/config";

export const runtime = "nodejs";
export function POST(request: NextRequest) {
  return apply(request, "podcast", GHL_WEBHOOK_URL);
}
