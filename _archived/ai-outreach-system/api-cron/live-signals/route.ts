import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import { runUnifiedLiveSignalScan } from "@/lib/live-signal-engine";

async function handleLiveSignals(request: Request) {
  const authHeader = request.headers.get("authorization");
  const { searchParams } = new URL(request.url);
  const querySecret = searchParams.get("secret");

  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}` &&
    querySecret !== process.env.CRON_SECRET
  ) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const maxAgeHours = Number(searchParams.get("maxAgeHours") || 6);
    const result = await runUnifiedLiveSignalScan({
      maxAgeHours: Number.isFinite(maxAgeHours) ? maxAgeHours : 6,
      maxNewToQualify: 20,
    });
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Live signals cron failed" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return handleLiveSignals(request);
}

export async function POST(request: Request) {
  return handleLiveSignals(request);
}
