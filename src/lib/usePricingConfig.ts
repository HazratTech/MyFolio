"use client";

import { useEffect, useState } from "react";
import { DEFAULT_PRICING_CONFIG, PricingConfigData } from "@/lib/pricing";

export function usePricingConfig() {
    const [config, setConfig] = useState<PricingConfigData>(DEFAULT_PRICING_CONFIG);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        let cancelled = false;
        fetch("/api/pricing")
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (!cancelled && data && data.tracks && data.addons) {
                    setConfig(data);
                }
            })
            .catch(() => {})
            .finally(() => {
                if (!cancelled) setLoaded(true);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    return { config, loaded };
}
