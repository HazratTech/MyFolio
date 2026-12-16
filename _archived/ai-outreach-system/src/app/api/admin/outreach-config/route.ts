import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import dbConnect from "@/lib/db";
import OutreachConfig, { OutreachChannel } from "@/models/OutreachConfig";
import OutreachLog from "@/models/OutreachLog";
import Partner from "@/models/Partner";
import Lead from "@/models/Lead";
import {
  ensureOutreachConfig,
  runDailyOutreachHarvest,
  runOutreachDripTick,
} from "@/lib/outreach-autopilot";

export async function GET(request: Request) {
  await dbConnect();
  try {
    const { searchParams } = new URL(request.url);
    const channelParam = searchParams.get("channel") as OutreachChannel | null;

    if (channelParam === "partners" || channelParam === "leads") {
      const config = await ensureOutreachConfig(channelParam);
      const [queuedCount, logs] = await Promise.all([
        channelParam === "partners"
          ? Partner.countDocuments({
              status: "New",
              email: { $exists: true, $ne: "" },
              "personalizedPitch.sentAt": { $exists: false },
            })
          : Lead.countDocuments({
              status: "New",
              email: { $exists: true, $ne: "" },
              sentAt: { $exists: false },
              autoSendError: { $in: ["", null] },
            }),
        OutreachLog.find({ channel: channelParam })
          .sort({ createdAt: -1 })
          .limit(12)
          .lean(),
      ]);

      return NextResponse.json(
        { success: true, config, queuedCount, logs },
        { headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }

    const [partnersConfig, leadsConfig, partnerQueue, leadQueue] =
      await Promise.all([
        ensureOutreachConfig("partners"),
        ensureOutreachConfig("leads"),
        Partner.countDocuments({
          status: "New",
          email: { $exists: true, $ne: "" },
          "personalizedPitch.sentAt": { $exists: false },
        }),
        Lead.countDocuments({
          status: "New",
          email: { $exists: true, $ne: "" },
          sentAt: { $exists: false },
          autoSendError: { $in: ["", null] },
        }),
      ]);

    return NextResponse.json(
      {
        success: true,
        partners: { config: partnersConfig, queuedCount: partnerQueue },
        leads: { config: leadsConfig, queuedCount: leadQueue },
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  await dbConnect();
  try {
    const body = await request.json();
    const channel = body.channel as OutreachChannel;
    if (channel !== "partners" && channel !== "leads") {
      return NextResponse.json(
        { success: false, error: "Valid channel ('partners' or 'leads') required" },
        { status: 400 }
      );
    }

    const config = await ensureOutreachConfig(channel);
    const updates: Record<string, any> = {};
    if (typeof body.enabled === "boolean") updates.enabled = body.enabled;
    if (body.dailyLimit !== undefined) {
      updates.dailyLimit = Math.max(1, Math.min(50, Number(body.dailyLimit)));
    }
    if (body.minDelaySeconds !== undefined) {
      updates.minDelaySeconds = Math.max(30, Number(body.minDelaySeconds));
    }
    if (body.maxDelaySeconds !== undefined) {
      updates.maxDelaySeconds = Math.max(
        updates.minDelaySeconds || config.minDelaySeconds,
        Number(body.maxDelaySeconds)
      );
    }
    if (typeof body.weekdaysOnly === "boolean") {
      updates.weekdaysOnly = body.weekdaysOnly;
    }
    if (typeof body.skipGenericPartnerInboxes === "boolean") {
      updates.skipGenericPartnerInboxes = body.skipGenericPartnerInboxes;
    }
    if (typeof body.autoHarvestEnabled === "boolean") {
      updates.autoHarvestEnabled = body.autoHarvestEnabled;
    }

    const updated = await OutreachConfig.findByIdAndUpdate(
      config._id,
      { $set: updates },
      { new: true }
    );

    return NextResponse.json({ success: true, config: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  await dbConnect();
  try {
    const body = await request.json().catch(() => ({}));
    const action = body.action as "harvest" | "sendOne";
    const channel = (body.channel || "partners") as OutreachChannel;

    if (action === "harvest") {
      const result = await runDailyOutreachHarvest(channel);
      return NextResponse.json({ success: true, result });
    }

    if (action === "sendOne") {
      const result = await runOutreachDripTick(channel, { force: true });
      return NextResponse.json({ success: true, result });
    }

    return NextResponse.json(
      { success: false, error: "Invalid action" },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
