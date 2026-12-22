export function getCookie(name: string): string | null {
    if (typeof document === "undefined") return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
    return null;
}

export function hasAnalyticsConsent(): boolean {
    const savedConsent = getCookie("cookie_consent");
    if (!savedConsent) return true;
    try {
        const parsed = JSON.parse(savedConsent);
        return parsed.analytics !== false;
    } catch {
        return true;
    }
}

export function trackEvent(eventName: string, params?: Record<string, any>) {
    if (typeof window === "undefined") return;

    const hasConsent = hasAnalyticsConsent();

    if (hasConsent) {
        const gtag = (window as any).gtag;
        if (typeof gtag === "function") {
            gtag("event", eventName, params);
        } else {
            const dataLayer = (window as any).dataLayer || [];
            dataLayer.push({ event: eventName, ...params });
        }
    }
}
