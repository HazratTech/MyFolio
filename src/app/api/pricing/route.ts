import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import dbConnect from "@/lib/db";
import PricingConfig from "@/models/PricingConfig";
import { DEFAULT_PRICING_CONFIG, PricingConfigData, TrackKey, AddonKey } from "@/lib/pricing";
import { verifyToken } from "@/lib/session";

export const dynamic = "force-dynamic";

function sanitizeConfig(raw: any): PricingConfigData {
    const num = (val: any, fallback: number) => {
        const parsed = Number(val);
        return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : fallback;
    };

    const tracks = { ...DEFAULT_PRICING_CONFIG.tracks };
    (["discord", "mobile", "ai", "backend"] as TrackKey[]).forEach((k) => {
        const src = raw?.tracks?.[k];
        const def = DEFAULT_PRICING_CONFIG.tracks[k];
        tracks[k] = {
            minUsd: num(src?.minUsd, def.minUsd),
            maxUsd: num(src?.maxUsd, def.maxUsd),
            growthUsd: num(src?.growthUsd, def.growthUsd),
            enterpriseUsd: num(src?.enterpriseUsd, def.enterpriseUsd),
        };
    });

    const addons = { ...DEFAULT_PRICING_CONFIG.addons };
    (["payments", "dashboard", "offline", "integrations", "express"] as AddonKey[]).forEach((k) => {
        const src = raw?.addons?.[k];
        const def = DEFAULT_PRICING_CONFIG.addons[k];
        addons[k] = {
            minUsd: num(src?.minUsd, def.minUsd),
            maxUsd: num(src?.maxUsd, def.maxUsd),
        };
    });

    return {
        usdToInr: num(raw?.usdToInr, DEFAULT_PRICING_CONFIG.usdToInr),
        tracks,
        addons,
    };
}

export async function GET() {
    try {
        await dbConnect();
        let doc = await PricingConfig.findOne({ key: "default" }).lean();
        if (!doc) {
            doc = await PricingConfig.create({ key: "default", ...DEFAULT_PRICING_CONFIG });
        }
        return NextResponse.json(sanitizeConfig(doc), {
            headers: { "Cache-Control": "no-store, max-age=0" },
        });
    } catch (error) {
        console.error("Failed to fetch pricing config:", error);
        return NextResponse.json(DEFAULT_PRICING_CONFIG);
    }
}

export async function PUT(req: Request) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("admin_session")?.value;
        const session = token ? await verifyToken(token) : null;
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();
        const body = await req.json();
        const clean = sanitizeConfig(body);

        const updated = await PricingConfig.findOneAndUpdate(
            { key: "default" },
            { $set: { key: "default", ...clean } },
            { upsert: true, new: true }
        ).lean();

        return NextResponse.json({ success: true, data: sanitizeConfig(updated) });
    } catch (error) {
        console.error("Failed to update pricing config:", error);
        return NextResponse.json({ error: "Failed to save pricing configuration" }, { status: 500 });
    }
}
