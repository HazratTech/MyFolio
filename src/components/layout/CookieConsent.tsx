"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, Shield, Settings, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ConsentSettings {
    necessary: boolean;
    analytics: boolean;
    advertising: boolean;
}

const COOKIE_NAME = "cookie_consent";
const EVENT_NAME = "cookieConsentUpdated";

// Helper to get cookie on the client side
function getCookie(name: string): string | null {
    if (typeof document === "undefined") return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
    return null;
}

// Helper to set cookie on the client side
function setCookie(name: string, value: string, days: number = 365) {
    if (typeof document === "undefined") return;
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    const expires = `; expires=${date.toUTCString()}`;
    document.cookie = `${name}=${value || ""}${expires}; path=/; SameSite=Lax; Secure`;
}

export function CookieConsent() {
    const [isOpen, setIsOpen] = useState(false);
    const [showCustomize, setShowCustomize] = useState(false);
    const [preferences, setPreferences] = useState<ConsentSettings>({
        necessary: true,
        analytics: true,
        advertising: false,
    });

    useEffect(() => {
        // Check if user already consented
        const savedConsent = getCookie(COOKIE_NAME);
        if (!savedConsent) {
            // Delay banner subtly so first impression focuses on hero
            const timer = setTimeout(() => setIsOpen(true), 2500);
            return () => clearTimeout(timer);
        } else {
            try {
                const parsed = JSON.parse(savedConsent) as ConsentSettings;
                window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: parsed }));
            } catch {
                setIsOpen(true);
            }
        }
    }, []);

    // Listen for global href="#cookie-settings" and data-cookie-settings clicks
    useEffect(() => {
        const handleGlobalClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const trigger = target.closest("a[href='#cookie-settings'], button[data-cookie-settings], [data-cookie-settings]");
            if (trigger) {
                e.preventDefault();
                const savedConsent = getCookie(COOKIE_NAME);
                if (savedConsent) {
                    try {
                        setPreferences(JSON.parse(savedConsent));
                    } catch (err) {}
                }
                setShowCustomize(true);
                setIsOpen(true);
            }
        };

        document.addEventListener("click", handleGlobalClick);
        return () => document.removeEventListener("click", handleGlobalClick);
    }, []);

    const savePreferences = (updatedPrefs: ConsentSettings) => {
        setCookie(COOKIE_NAME, JSON.stringify(updatedPrefs));
        setIsOpen(false);
        setShowCustomize(false);

        // Notify analytics listeners immediately
        if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: updatedPrefs }));
        }
    };

    const handleAcceptAll = () => {
        const allApproved = { necessary: true, analytics: true, advertising: false };
        savePreferences(allApproved);
    };

    const handleDeclineNonEssential = () => {
        const essentialOnly = { necessary: true, analytics: false, advertising: false };
        savePreferences(essentialOnly);
    };

    const handleSaveCustom = () => {
        savePreferences(preferences);
    };

    const togglePreference = (key: keyof ConsentSettings) => {
        if (key === "necessary") return;
        setPreferences((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    return (
        <>
            <span id="cookie-settings" className="sr-only pointer-events-none" aria-hidden="true" />
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 100, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 260, damping: 25 }}
                        className="fixed bottom-4 left-4 right-4 sm:right-auto sm:bottom-6 sm:left-6 sm:max-w-sm z-[60] rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md shadow-[0_20px_50px_rgba(15,23,42,0.14)] p-5 text-slate-900 font-sans"
                    >
                    <div className="flex gap-3.5 items-start mb-4">
                        <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-xl text-blue-600 shrink-0">
                            <Cookie className="w-5 h-5" />
                        </div>
                        <div>
                            <h4 className="font-bold text-base text-slate-950 mb-1 flex items-center gap-1.5 font-heading">
                                Cookie Preferences
                                <Shield className="w-4 h-4 text-emerald-600" />
                            </h4>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                We use lightweight analytics cookies to understand site performance and improve engineering guides. Zero third-party ads.
                            </p>
                        </div>
                    </div>

                    {showCustomize ? (
                        <div className="space-y-3 mb-4 pt-3 border-t border-slate-100">
                            {/* Necessary Cookies */}
                            <div className="flex justify-between items-center bg-slate-50 border border-slate-200/80 p-3 rounded-xl">
                                <div>
                                    <h5 className="font-semibold text-xs text-slate-900 flex items-center gap-1.5">
                                        Essential
                                        <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded-full uppercase">Active</span>
                                    </h5>
                                    <p className="text-[11px] text-slate-500 mt-0.5">Required for site sessions and preferences.</p>
                                </div>
                                <div className="w-9 h-5 bg-blue-600/30 rounded-full flex items-center px-0.5 justify-end cursor-not-allowed">
                                    <div className="w-4 h-4 bg-blue-600 rounded-full" />
                                </div>
                            </div>

                            {/* Analytics Cookies */}
                            <div className="flex justify-between items-center bg-slate-50 border border-slate-200/80 p-3 rounded-xl">
                                <div>
                                    <h5 className="font-semibold text-xs text-slate-900">Analytics Cookies</h5>
                                    <p className="text-[11px] text-slate-500 mt-0.5">Measures traffic and scope estimator usage.</p>
                                </div>
                                <button
                                    onClick={() => togglePreference("analytics")}
                                    className={`w-9 h-5 rounded-full flex items-center px-0.5 transition-colors duration-200 cursor-pointer ${
                                        preferences.analytics ? "bg-blue-600 justify-end" : "bg-slate-300 justify-start"
                                    }`}
                                    aria-label="Toggle analytics cookies"
                                >
                                    <div className="w-4 h-4 bg-white rounded-full shadow-xs" />
                                </button>
                            </div>

                            <div className="flex gap-2 pt-1">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setShowCustomize(false)}
                                    className="flex-1 bg-white border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs cursor-pointer"
                                >
                                    Back
                                </Button>
                                <Button
                                    size="sm"
                                    onClick={handleSaveCustom}
                                    style={{ backgroundColor: "#2563eb", color: "#ffffff" }}
                                    className="flex-1 hover:opacity-90 text-white font-semibold rounded-xl text-xs cursor-pointer"
                                >
                                    Save Choices
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-2 pt-3 border-t border-slate-100">
                            <div className="flex gap-2">
                                <Button
                                    onClick={handleAcceptAll}
                                    style={{ backgroundColor: "#2563eb", color: "#ffffff" }}
                                    className="flex-1 hover:opacity-90 text-white font-semibold rounded-xl py-2 text-xs cursor-pointer"
                                >
                                    Accept
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={handleDeclineNonEssential}
                                    className="flex-1 bg-white border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl py-2 text-xs cursor-pointer"
                                >
                                    Essential Only
                                </Button>
                            </div>
                            <button
                                onClick={() => setShowCustomize(true)}
                                className="w-full text-slate-500 hover:text-slate-900 flex items-center justify-center gap-1.5 text-[11px] py-1 bg-transparent border-none cursor-pointer hover:underline transition-colors"
                            >
                                <Settings className="w-3 h-3 text-blue-600" />
                                Customize Settings
                            </button>
                        </div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
        </>
    );
}
