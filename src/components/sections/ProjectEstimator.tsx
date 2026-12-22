"use client";

import React, { useMemo, useState } from "react";
import {
  Bot,
  Smartphone,
  Sparkles,
  Server,
  Check,
  Copy,
  Send,
  ShieldCheck,
  Clock,
  DollarSign,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { usePricingConfig } from "@/lib/usePricingConfig";
import { AddonKey, TrackKey } from "@/lib/pricing";

type ServiceKey = TrackKey;

interface ServiceMeta {
  id: ServiceKey;
  label: string;
  tagline: string;
  minWeeks: number;
  maxWeeks: number;
  monthlyOps: string;
  proofLabel: string;
  proofHref: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SERVICES_META: ServiceMeta[] = [
  {
    id: "discord",
    label: "Discord / Telegram Bot",
    tagline: "Economy, shop, moderation, payouts, role gates & dashboards",
    minWeeks: 1,
    maxWeeks: 1.5,
    monthlyOps: "~$4/mo Hetzner VPS",
    proofLabel: "See shipped bots (OPShop, ClutchBot, Clock In N Out)",
    proofHref: "/discord-bot",
    icon: Bot,
  },
  {
    id: "mobile",
    label: "Android / KMP Mobile App",
    tagline: "Native Kotlin, Jetpack Compose, offline-first SQLDelight & iOS KMP",
    minWeeks: 2,
    maxWeeks: 3,
    monthlyOps: "$0 offline-first · $5–15/mo API",
    proofLabel: "See KarigoJobs, ZeroLedger & OneDrop Android apps",
    proofHref: "/mobile-app-development",
    icon: Smartphone,
  },
  {
    id: "ai",
    label: "AI Agent & RAG Chatbot",
    tagline: "Guardrailed LLM workflows, Shopify/CRM support, knowledge retrieval",
    minWeeks: 1,
    maxWeeks: 2,
    monthlyOps: "~$3–10/mo OpenAI / Gemini API",
    proofLabel: "Explore AI Chatbot systems",
    proofHref: "/ai-chatbot-development",
    icon: Sparkles,
  },
  {
    id: "backend",
    label: "Backend API / Scraper / Automation",
    tagline: "FastAPI, Ktor, MongoDB/Redis pipelines, webhooks & custom ETL",
    minWeeks: 1,
    maxWeeks: 2,
    monthlyOps: "$5–12/mo Docker / DB",
    proofLabel: "View shipped Backend architecture",
    proofHref: "/projects",
    icon: Server,
  },
];

interface AddonMeta {
  id: AddonKey;
  label: string;
  detail: string;
  extraWeeks: number;
}

const ADDONS_META: AddonMeta[] = [
  {
    id: "payments",
    label: "Stripe / Crypto Payments & Webhooks",
    detail: "Automated checkout, subscriptions, escrow or payout ledger",
    extraWeeks: 0.5,
  },
  {
    id: "dashboard",
    label: "Admin Web Dashboard",
    detail: "Next.js control panel for managing users, orders & analytics",
    extraWeeks: 1,
  },
  {
    id: "offline",
    label: "Offline-First Sync / Biometric Auth",
    detail: "Local SQLite/Room persistence with encrypted cloud delta sync",
    extraWeeks: 0.5,
  },
  {
    id: "integrations",
    label: "Third-Party APIs / Scraping Pipelines",
    detail: "Shopify, Discord, Google Workspace, Slack, or live feed ingestion",
    extraWeeks: 0.5,
  },
  {
    id: "express",
    label: "7-Day Priority Sprint Delivery",
    detail: "Dedicated fast-track delivery with daily builds & TestFlight/APK drops",
    extraWeeks: -0.5,
  },
];

export default function ProjectEstimator() {
  const { config: pricing } = usePricingConfig();
  const [selectedService, setSelectedService] = useState<ServiceKey>("discord");
  const [selectedAddons, setSelectedAddons] = useState<string[]>(["payments"]);
  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const SERVICES = useMemo(
    () =>
      SERVICES_META.map((m) => ({
        ...m,
        ...pricing.tracks[m.id],
      })),
    [pricing]
  );

  const ADDONS = useMemo(
    () =>
      ADDONS_META.map((m) => ({
        ...m,
        ...pricing.addons[m.id],
      })),
    [pricing]
  );

  const activeService = SERVICES.find((s) => s.id === selectedService) || SERVICES[0];

  const estimate = useMemo(() => {
    let minUsd = activeService.minUsd;
    let maxUsd = activeService.maxUsd;
    let minW = activeService.minWeeks;
    let maxW = activeService.maxWeeks;

    const chosenAddons = ADDONS.filter((a) => selectedAddons.includes(a.id));
    for (const a of chosenAddons) {
      minUsd += a.minUsd;
      maxUsd += a.maxUsd;
      minW += a.extraWeeks;
      maxW += a.extraWeeks;
    }

    return {
      minUsd: Math.round(minUsd / 25) * 25,
      maxUsd: Math.round(maxUsd / 25) * 25,
      minWeeks: Math.max(0.5, Number(minW.toFixed(1))),
      maxWeeks: Math.max(1, Number(maxW.toFixed(1))),
      chosenAddons,
    };
  }, [activeService, selectedAddons, ADDONS]);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const scopeSummaryText = useMemo(() => {
    const addonsText =
      estimate.chosenAddons.length > 0
        ? estimate.chosenAddons.map((a) => `- ${a.label}`).join("\n")
        : "- Core MVP Scope";
    return `Hi Hazrat, I used the Neatline Cost Estimator:

Service: ${activeService.label}
Modules:
${addonsText}

Estimated Range: $${estimate.minUsd.toLocaleString()} - $${estimate.maxUsd.toLocaleString()}
Timeline: ${estimate.minWeeks} - ${estimate.maxWeeks} weeks
${notes.trim() ? `\nProject Notes: ${notes.trim()}` : ""}`;
  }, [activeService.label, estimate, notes]);

  const telegramHref = `https://t.me/hazratummar?text=${encodeURIComponent(
    scopeSummaryText
  )}`;

  const handleCopyScope = () => {
    navigator.clipboard.writeText(scopeSummaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDirectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientContact.trim()) {
      setSubmitError("Enter your email, Discord, or Telegram handle.");
      return;
    }
    setSending(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          embeds: [
            {
              title: `🧮 New /estimate Scope Request — ${activeService.label}`,
              color: 0x2563eb,
              fields: [
                {
                  name: "Client Name",
                  value: clientName.trim() || "Anonymous Founder",
                  inline: true,
                },
                {
                  name: "Contact (Email / Discord / TG)",
                  value: clientContact.trim(),
                  inline: true,
                },
                {
                  name: "Estimated Budget & Timeline",
                  value: `$${estimate.minUsd.toLocaleString()} – $${estimate.maxUsd.toLocaleString()} (${estimate.minWeeks}–${estimate.maxWeeks} wks)`,
                  inline: false,
                },
                {
                  name: "Selected Scope",
                  value:
                    estimate.chosenAddons.map((a) => `• ${a.label}`).join("\n") ||
                    "Core MVP",
                  inline: false,
                },
                ...(notes.trim()
                  ? [{ name: "Notes", value: notes.trim().slice(0, 900), inline: false }]
                  : []),
              ],
              timestamp: new Date().toISOString(),
            },
          ],
        }),
      });
      if (!res.ok) throw new Error("Failed to send estimate");
      setSentSuccess(true);
      setClientName("");
      setClientContact("");
      setNotes("");
    } catch (err: any) {
      setSubmitError(err.message || "Could not send request.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
      <div className="max-w-3xl mb-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-4">
          <DollarSign className="w-3.5 h-3.5" />
          Transparent Fixed-Scope Calculator
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
          Estimate Your Software Build in 30 Seconds
        </h1>
        <p className="mt-3 text-base text-slate-600 leading-relaxed">
          Work directly with a solo senior engineer—no agency middlemen, Day-1 GitHub repo
          ownership, transparent monthly hosting cost, and milestone delivery.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Builder */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Service */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-4">
              1. What are you building?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SERVICES.map((svc) => {
                const Icon = svc.icon;
                const active = svc.id === selectedService;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => setSelectedService(svc.id)}
                    className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                        : "border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-300 text-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <Icon
                        className={`w-4 h-4 ${
                          active ? "text-blue-400" : "text-blue-600"
                        }`}
                      />
                      <span
                        className={`text-[11px] font-mono font-semibold ${
                          active ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        from ${svc.minUsd}
                      </span>
                    </div>
                    <div className="font-semibold text-sm">{svc.label}</div>
                    <div
                      className={`text-xs mt-1 leading-relaxed ${
                        active ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      {svc.tagline}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 text-xs text-slate-500">
              Proof:{" "}
              <a
                href={activeService.proofHref}
                className="text-blue-600 hover:underline font-medium inline-flex items-center gap-1"
              >
                {activeService.proofLabel}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Step 2: Modules */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-4">
              2. Select Required Modules
            </h2>
            <div className="space-y-2.5">
              {ADDONS.map((addon) => {
                const checked = selectedAddons.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={`w-full text-left flex items-start justify-between gap-3 p-3.5 rounded-xl border transition-all cursor-pointer ${
                      checked
                        ? "border-blue-500 bg-blue-50/60"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          checked
                            ? "bg-blue-600 border-blue-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          {addon.label}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {addon.detail}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-semibold text-slate-700 whitespace-nowrap">
                      +${addon.minUsd}–${addon.maxUsd}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Live Output & Direct Chat Handoff */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Estimated Investment
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold">
                Fixed-Scope Milestone
              </span>
            </div>

            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-mono tabular-nums">
                ${estimate.minUsd.toLocaleString()} – ${estimate.maxUsd.toLocaleString()}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <strong>
                    {estimate.minWeeks}–{estimate.maxWeeks} weeks
                  </strong>{" "}
                  delivery
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Day-1 GitHub handover
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1.5">
              <div className="font-semibold text-slate-800">
                Transparent Monthly Operating Cost &amp; B2B Safeguards
              </div>
              <div className="text-slate-600 leading-relaxed">
                {activeService.monthlyOps} · <strong>30 days free bug fixes</strong> after launch · Formal GST / export-ready invoices &amp; NDA-friendly from Day 1.
              </div>
            </div>

            {/* Instant Chat Links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                Send on Telegram
              </a>
              <button
                type="button"
                onClick={handleCopyScope}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Scope Copied (Discord: @ihazratummar)
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Scope for Discord
                  </>
                )}
              </button>
            </div>

            {/* Direct Lock-In Form */}
            <form
              onSubmit={handleDirectSubmit}
              className="pt-4 border-t border-slate-100 space-y-3"
            >
              <div className="text-xs font-semibold text-slate-800">
                Or get an exact fixed quote within 24 hours:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Your Name"
                  className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                />
                <input
                  type="text"
                  required
                  value={clientContact}
                  onChange={(e) => setClientContact(e.target.value)}
                  placeholder="Email, Discord or Telegram *"
                  className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                />
              </div>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Brief details about what you want built (optional)..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
              />
              {submitError && (
                <div className="text-xs text-rose-600">{submitError}</div>
              )}
              {sentSuccess ? (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-800">
                  Scope sent! Hazrat will reply directly via your contact handle shortly.
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {sending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Request Fixed Architecture Quote
                </button>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
