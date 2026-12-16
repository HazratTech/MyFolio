export type TrackKey = "discord" | "mobile" | "ai" | "backend";
export type AddonKey = "payments" | "dashboard" | "offline" | "integrations" | "express";

export interface TrackPricing {
    minUsd: number;
    maxUsd: number;
    growthUsd: number;
    enterpriseUsd: number;
}

export interface AddonPricing {
    minUsd: number;
    maxUsd: number;
}

export interface PricingConfigData {
    usdToInr: number;
    tracks: Record<TrackKey, TrackPricing>;
    addons: Record<AddonKey, AddonPricing>;
}

export const DEFAULT_PRICING_CONFIG: PricingConfigData = {
    usdToInr: 84,
    tracks: {
        discord: { minUsd: 125, maxUsd: 250, growthUsd: 350, enterpriseUsd: 750 },
        mobile: { minUsd: 350, maxUsd: 700, growthUsd: 1290, enterpriseUsd: 2500 },
        ai: { minUsd: 150, maxUsd: 400, growthUsd: 750, enterpriseUsd: 1600 },
        backend: { minUsd: 150, maxUsd: 300, growthUsd: 650, enterpriseUsd: 1500 },
    },
    addons: {
        payments: { minUsd: 75, maxUsd: 150 },
        dashboard: { minUsd: 100, maxUsd: 225 },
        offline: { minUsd: 75, maxUsd: 175 },
        integrations: { minUsd: 75, maxUsd: 150 },
        express: { minUsd: 100, maxUsd: 175 },
    },
};

export function toInrNumber(usd: number, rate: number): number {
    return Math.round((usd * rate) / 1000) * 1000;
}

export function formatInr(usd: number, rate: number): string {
    return `₹${toInrNumber(usd, rate).toLocaleString("en-IN")}`;
}
