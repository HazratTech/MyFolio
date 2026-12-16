import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import { runOutreachDripTick } from "@/lib/outreach-autopilot";

async function handleDrip(request: Request) {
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
    const channelParam = searchParams.get("channel") || "all";
    const results: Record<string, any> = {};

    if (channelParam === "all" || channelParam === "partners") {
      results.partners = await runOutreachDripTick("partners");
    }
    if (channelParam === "all" || channelParam === "leads") {
      results.leads = await runOutreachDripTick("leads");
    }

    return NextResponse.json({ success: true, results });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Drip tick failed" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return handleDrip(request);
}

export async function POST(request: Request) {
  return handleDrip(request);
}
