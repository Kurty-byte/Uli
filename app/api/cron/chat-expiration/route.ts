import { NextResponse } from "next/server";
import { verifyCronSecret } from "@/lib/chat/cron-auth";
import { runChatExpirationSweep } from "@/lib/chat/expiration-server";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret?.trim()) {
    return NextResponse.json(
      { error: "CRON_SECRET is not configured." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!verifyCronSecret(request.headers.get("authorization"), secret)) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const result = await runChatExpirationSweep();
  return NextResponse.json(result, {
    status: result.ok ? 200 : 500,
    headers: { "Cache-Control": "no-store" },
  });
}
