import { Schema, model, models } from "mongoose";
import { DEFAULT_PRICING_CONFIG } from "@/lib/pricing";

const TrackSchema = new Schema(
    {
        minUsd: { type: Number, required: true },
        maxUsd: { type: Number, required: true },
        growthUsd: { type: Number, required: true },
        enterpriseUsd: { type: Number, required: true },
    },
    { _id: false }
);

const AddonSchema = new Schema(
    {
        minUsd: { type: Number, required: true },
        maxUsd: { type: Number, required: true },
    },
    { _id: false }
);

const PricingConfigSchema = new Schema(
    {
        key: { type: String, default: "default", unique: true },
        usdToInr: { type: Number, default: DEFAULT_PRICING_CONFIG.usdToInr },
        tracks: {
            discord: { type: TrackSchema, default: () => ({ ...DEFAULT_PRICING_CONFIG.tracks.discord }) },
            mobile: { type: TrackSchema, default: () => ({ ...DEFAULT_PRICING_CONFIG.tracks.mobile }) },
            ai: { type: TrackSchema, default: () => ({ ...DEFAULT_PRICING_CONFIG.tracks.ai }) },
            backend: { type: TrackSchema, default: () => ({ ...DEFAULT_PRICING_CONFIG.tracks.backend }) },
        },
        addons: {
            payments: { type: AddonSchema, default: () => ({ ...DEFAULT_PRICING_CONFIG.addons.payments }) },
            dashboard: { type: AddonSchema, default: () => ({ ...DEFAULT_PRICING_CONFIG.addons.dashboard }) },
            offline: { type: AddonSchema, default: () => ({ ...DEFAULT_PRICING_CONFIG.addons.offline }) },
            integrations: { type: AddonSchema, default: () => ({ ...DEFAULT_PRICING_CONFIG.addons.integrations }) },
            express: { type: AddonSchema, default: () => ({ ...DEFAULT_PRICING_CONFIG.addons.express }) },
        },
    },
    { timestamps: true }
);

const PricingConfig = models.PricingConfig || model("PricingConfig", PricingConfigSchema);

export default PricingConfig;
