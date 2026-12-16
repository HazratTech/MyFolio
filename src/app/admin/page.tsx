import React from "react";
import Link from "next/link";
import dbConnect from "@/lib/db";
import Project from "@/models/Project";
import Testimonial from "@/models/Testimonial";
import Lead from "@/models/Lead";
import Invoice from "@/models/Invoice";
import Conversion from "@/models/Conversion";
import {
    Target,
    FolderKanban,
    MessageSquare,
    ArrowUpRight,
    Plus,
    Sparkles,
    Receipt,
    Landmark,
    ArrowRightLeft,
    Calculator,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
    await dbConnect();

    const [
        projectCount,
        testimonialCount,
        leadTotal,
        leadNew,
        leadActive,
        billingInvoices,
        billingConversions,
    ] = await Promise.all([
        Project.countDocuments(),
        Testimonial.countDocuments(),
        Lead.countDocuments(),
        Lead.countDocuments({ status: "New" }),
        Lead.countDocuments({ status: { $in: ["Contacted", "In Discussion", "Closed"] } }),
        Invoice.find().select("currency totalAmount reconciliationStatus").lean(),
        Conversion.find().select("receivedINR").lean(),
    ]);

    const totalInvoicedUSD = billingInvoices.reduce(
        (sum: number, inv: any) => sum + (inv.currency === "USD" ? Number(inv.totalAmount || 0) : 0),
        0
    );
    const totalBankCreditedINR = billingConversions.reduce(
        (sum: number, conv: any) => sum + Number(conv.receivedINR || 0),
        0
    );
    const unreconciledCount = billingInvoices.filter(
        (inv: any) => inv.reconciliationStatus === "UNRECONCILED"
    ).length;

    const kpis = [
        {
            name: "Billing & Realized",
            value: `$${totalInvoicedUSD.toLocaleString()}`,
            sub: `₹${totalBankCreditedINR.toLocaleString()} credited · ${unreconciledCount} pending UTR`,
            href: "/admin/billing",
            icon: Landmark,
            iconBg: "bg-emerald-50 border-emerald-200/80 text-emerald-600",
        },
        {
            name: "Live Signal Leads",
            value: leadTotal,
            sub: `${leadNew} new inquiries · ${leadActive} active`,
            href: "/admin/leads",
            icon: Target,
            iconBg: "bg-indigo-50 border-indigo-200/80 text-indigo-600",
        },
        {
            name: "Portfolio & Proof",
            value: projectCount,
            sub: `${testimonialCount} verified client reviews`,
            href: "/admin/projects",
            icon: FolderKanban,
            iconBg: "bg-amber-50 border-amber-200/80 text-amber-600",
        },
    ];

    const quickLinks = [
        {
            title: "Open Billing & Tax Suite",
            desc: `${billingInvoices.length} invoices tracked · ${unreconciledCount} crypto receipt(s) pending UTR.`,
            href: unreconciledCount > 0 ? "/admin/billing?tab=reconciliation" : "/admin/billing",
            icon: unreconciledCount > 0 ? ArrowRightLeft : Receipt,
            badge: unreconciledCount > 0 ? "Action Needed" : "Finance",
        },
        {
            title: "Review Live Signals",
            desc: `${leadNew} live hiring signals captured from Reddit, HN, GitHub & Freelancer.`,
            href: "/admin/leads",
            icon: Target,
            badge: "Live Signals",
        },
        {
            title: "Client Reactivation & Referrals",
            desc: "Follow up with dormant clients & copy referral check-in templates.",
            href: "/admin/billing?tab=clients",
            icon: MessageSquare,
            badge: "Retention",
        },
        {
            title: "Publish New Project",
            desc: "Add shipped case studies, bot builds, or mobile demos.",
            href: "/admin/projects/new",
            icon: Plus,
            badge: "Portfolio",
        },
    ];

    return (
        <div className="space-y-6 pb-12">
            {/* Top Command Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-tight text-slate-950">
                        Dashboard Overview
                    </h1>
                    <p className="text-sm text-slate-600 mt-1">
                        Neatline client acquisition, live hiring signals, and billing operations.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                        href="/estimate"
                        target="_blank"
                        className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold h-9 px-4 rounded-xl shadow-xs transition-colors"
                    >
                        <Calculator className="w-3.5 h-3.5 text-blue-600" />
                        <span>View Cost Estimator</span>
                    </Link>

                    <Link
                        href="/admin/billing"
                        className="inline-flex items-center gap-1.5 bg-slate-950 hover:bg-black text-white text-xs font-semibold h-9 px-4 rounded-xl shadow-xs transition-colors"
                    >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Open Billing Suite</span>
                    </Link>
                </div>
            </div>

            {/* 3-Card KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {kpis.map((item) => (
                    <Link
                        key={item.name}
                        href={item.href}
                        className="group p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                {item.name}
                            </span>
                            <div className={`w-8 h-8 rounded-xl border flex items-center justify-center ${item.iconBg}`}>
                                <item.icon className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-3">
                            <div className="text-3xl font-black font-mono text-slate-950 tracking-tight flex items-baseline justify-between">
                                <span>{item.value}</span>
                                <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 transition-colors" />
                            </div>
                            <p className="text-xs text-slate-500 mt-1 font-medium">{item.sub}</p>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Quick Launch + Proof Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
                        <h2 className="text-sm font-bold text-slate-950 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-blue-600" />
                            <span>Client Acquisition &amp; Finance Workflows</span>
                        </h2>
                        <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase">Workflows</span>
                    </div>

                    <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {quickLinks.map((q) => (
                            <Link
                                key={q.title}
                                href={q.href}
                                className="group flex items-start gap-3 p-3.5 rounded-xl border border-slate-200/70 hover:border-slate-300 hover:bg-slate-50/90 transition-all"
                            >
                                <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-700 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-colors shrink-0 mt-0.5">
                                    <q.icon className="w-4 h-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs font-bold text-slate-950 group-hover:text-blue-600 transition-colors truncate">
                                            {q.title}
                                        </p>
                                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                                            {q.badge}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{q.desc}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-4">
                    <Link
                        href="/admin/testimonials"
                        className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 shadow-xs transition-all group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600">
                                <MessageSquare className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-950">Client Testimonials</p>
                                <p className="text-[11px] text-slate-500">{testimonialCount} published reviews live on site</p>
                            </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                    </Link>

                    <Link
                        href="/admin/leads"
                        className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 shadow-xs transition-all group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-blue-600">
                                <Target className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-950">Live Hiring Signal Feed</p>
                                <p className="text-[11px] text-slate-500">Reddit, HN, GitHub &amp; Freelancer radar</p>
                            </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
