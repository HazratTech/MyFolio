import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
    ArrowRight,
    Compass,
    Sparkles,
    ChevronRight,
    Code2,
    CheckCircle2
} from "lucide-react";

export const metadata: Metadata = {
    title: "Sitemap & Capabilities Index | Neatline",
    description: "Complete architectural index of Neatline. Browse production services, shipped portfolio projects, interactive cost estimator, and direct contact links.",
    alternates: {
        canonical: "https://neatline.dev/sitemap",
    },
    openGraph: {
        title: "Neatline Architecture Index & Sitemap",
        description: "Complete directory of core engineering capabilities, shipped software projects, and interactive estimator by Hazrat Ummar Shaikh.",
        url: "https://neatline.dev/sitemap",
        type: "website",
    }
};

const CORE_PAGES = [
    {
        title: "Home",
        href: "/",
        description: "Studio overview, featured commercial systems, engineering metrics, and contact terminal."
    },
    {
        title: "Project Cost & Scope Estimator",
        href: "/estimate",
        description: "Interactive fixed-scope pricing and timeline calculator for bots, mobile apps, and AI agents."
    },
    {
        title: "About Hazrat Ummar Shaikh",
        href: "/about",
        description: "Lead engineer bio, technical background, architecture philosophy, and verified client credentials."
    },
    {
        title: "Engineering Services & Sprints",
        href: "/services",
        description: "End-to-end software development sprints, backend APIs, and microservices architecture."
    },
    {
        title: "Production Projects Portfolio",
        href: "/projects",
        description: "Shipped mobile apps, cloud architectures, AI tools, and developer utilities."
    },
    {
        title: "Direct Engineering Contact",
        href: "/contact",
        description: "Schedule technical discovery calls, sprint inquiries, or direct contract requests."
    }
];

const SPECIALIZED_SOLUTIONS = [
    {
        title: "Native Mobile App Development",
        href: "/mobile-app-development",
        badge: "Android & KMP",
        description: "Modern Jetpack Compose, Kotlin Multiplatform, and Swift native development with offline-first storage."
    },
    {
        title: "AI Chatbot & Assistant Engineering",
        href: "/ai-chatbot-development",
        badge: "RAG & Agents",
        description: "Deterministic LLM agents, vector embeddings, customer support copilots, and tool calling."
    },
    {
        title: "Custom Discord Bot Architecture",
        href: "/discord-bot",
        badge: "Automation",
        description: "High-throughput Discord bot clusters, payment verification, and community automations."
    }
];

const LEGAL_PAGES = [
    { title: "Privacy Policy", href: "/privacy-policy" },
    { title: "Terms of Service", href: "/terms-of-service" },
    { title: "Cookie Policy", href: "/cookie-policy" }
];

export default function SitemapPage() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "ItemPage",
        "name": "Neatline Sitemap & Architectural Index",
        "description": "Complete architectural index of Neatline core engineering capabilities and shipped software.",
        "url": "https://neatline.dev/sitemap",
        "breadcrumb": {
            "@type": "BreadcrumbList",
            "itemListElement": [
                {
                    "@type": "ListItem",
                    "position": 1,
                    "name": "Home",
                    "item": "https://neatline.dev"
                },
                {
                    "@type": "ListItem",
                    "position": 2,
                    "name": "Sitemap",
                    "item": "https://neatline.dev/sitemap"
                }
            ]
        }
    };

    return (
        <div className="min-h-screen bg-[#fafaf9] text-slate-900 selection:bg-blue-600 selection:text-white">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <section
                className="relative pt-24 pb-16 md:pt-32 md:pb-20 overflow-hidden bg-white border-b border-slate-200/80"
                style={{
                    backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
                    backgroundSize: "24px 24px"
                }}
            >
                <div className="container mx-auto px-6 max-w-6xl relative z-10">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 font-mono mb-6">
                        <Link href="/" className="hover:text-blue-600 transition-colors">Home</Link>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-slate-800 font-semibold">Sitemap &amp; Capabilities Index</span>
                    </nav>

                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold tracking-wide mb-6 shadow-xs">
                        <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                        <span>Complete Site &amp; Service Directory</span>
                    </div>

                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-black font-heading tracking-tight text-slate-950 max-w-4xl leading-[1.14] mb-6">
                        Site &amp; Capabilities <span style={{ color: "#2563eb" }}>Directory</span>
                    </h1>

                    <p className="text-lg md:text-xl text-slate-600 max-w-3xl leading-relaxed mb-8 font-normal">
                        Quick navigation to all core pages, specialized engineering sprints, shipped portfolio case studies, and the interactive scope estimator at Neatline.
                    </p>

                    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center gap-6 text-xs text-slate-700 font-medium">
                        <span className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-blue-600" />
                            <strong className="text-slate-950 font-bold">{CORE_PAGES.length}</strong> Core Platform Pages
                        </span>
                        <span className="hidden sm:inline text-slate-300">·</span>
                        <span className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-blue-600" />
                            <strong className="text-slate-950 font-bold">{SPECIALIZED_SOLUTIONS.length}</strong> Specialized Tracks
                        </span>
                    </div>
                </div>
            </section>

            <div className="py-16 md:py-20 bg-[#fafaf9]">
                <div className="container mx-auto px-6 max-w-6xl space-y-16">
                    <section>
                        <div className="flex items-center gap-2 mb-6 pb-3 border-b border-slate-200">
                            <Compass className="w-5 h-5 text-blue-600" />
                            <h2 className="text-2xl font-bold font-heading text-slate-950 tracking-tight">
                                Core Platform &amp; Services
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {CORE_PAGES.map((page) => (
                                <Link
                                    key={page.href}
                                    href={page.href}
                                    className="group p-6 bg-white border border-slate-200 rounded-2xl hover:border-blue-300 hover:shadow-sm transition-all flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-2">
                                            <h3 className="font-bold text-slate-950 group-hover:text-blue-600 transition-colors text-base font-heading">
                                                {page.title}
                                            </h3>
                                            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                                        </div>
                                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                            {page.description}
                                        </p>
                                    </div>
                                    <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-mono text-slate-400">
                                        neatline.dev{page.href}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>

                    <section>
                        <div className="flex items-center gap-2 mb-6 pb-3 border-b border-slate-200">
                            <Code2 className="w-5 h-5 text-blue-600" />
                            <h2 className="text-2xl font-bold font-heading text-slate-950 tracking-tight">
                                Engineering Disciplines
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {SPECIALIZED_SOLUTIONS.map((sol) => (
                                <Link
                                    key={sol.href}
                                    href={sol.href}
                                    className="group p-6 bg-white border border-slate-200 rounded-2xl hover:border-blue-300 hover:shadow-sm transition-all flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-3">
                                            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                                                {sol.badge}
                                            </span>
                                            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                                        </div>
                                        <h3 className="font-bold text-slate-950 group-hover:text-blue-600 transition-colors text-base font-heading mb-2">
                                            {sol.title}
                                        </h3>
                                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                            {sol.description}
                                        </p>
                                    </div>
                                    <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-mono text-slate-400">
                                        neatline.dev{sol.href}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>

                    <section className="pt-4">
                        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-200">
                            <Sparkles className="w-4 h-4 text-blue-600" />
                            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                                Legal &amp; Policies
                            </h2>
                        </div>

                        <div className="flex flex-wrap gap-4 text-xs">
                            {LEGAL_PAGES.map((legal) => (
                                <Link
                                    key={legal.href}
                                    href={legal.href}
                                    className="text-slate-600 hover:text-blue-600 transition-colors font-medium underline underline-offset-4 decoration-slate-200 hover:decoration-blue-400"
                                >
                                    {legal.title}
                                </Link>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
