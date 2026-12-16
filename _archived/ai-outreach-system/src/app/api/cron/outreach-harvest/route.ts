import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import { runDailyOutreachHarvest } from "@/lib/outreach-autopilot";
import type { OutreachChannel } from "@/models/OutreachConfig";

async function handleHarvest(request: Request) {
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
    const channelParam = (searchParams.get("channel") || "all") as
      | OutreachChannel
      | "all";
    const result = await runDailyOutreachHarvest(channelParam);
    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Harvest failed" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return handleHarvest(request);
}

export async function POST(request: Request) {
  return handleHarvest(request);
}
