import type { Metadata } from "next";
import { AIChatbotLanding } from "@/components/sections/AIChatbotLanding";

export const metadata: Metadata = {
    title: "Custom AI Chatbot & Automation Engineering | Neatline",
    description:
        "Custom AI chatbot development and conversational automation for websites, WhatsApp Business, and CRMs. Docs-grounded vector RAG knowledge bases, automated calendar scheduling, and 100% source code ownership.",
    alternates: {
        canonical: "/ai-chatbot-development",
    },
    keywords: [
        "AI chatbot development services",
        "WhatsApp chatbot development",
        "custom AI agent engineering",
        "RAG chatbot for business",
        "conversational AI agency",
        "HubSpot chatbot integration",
        "automated appointment booking chatbot",
        "customer support deflection bot",
        "enterprise conversational AI",
        "lead qualification chatbot",
        "B2B AI chatbot developer",
        "Hazrat Ummar Shaikh AI",
    ],
    openGraph: {
        title: "AI Chatbot & Conversational Automation Engineering | Neatline",
        description:
            "Stop losing inbound leads after hours. I build AI assistants for your website and WhatsApp grounded strictly in your docs, with instant calendar booking and 100% code ownership.",
        url: "https://neatline.dev/ai-chatbot-development",
        images: [
            {
                url: "https://neatline.dev/og-banner.png",
                width: 1200,
                height: 630,
                alt: "AI Chatbot & Conversational Automation Engineering | Neatline",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "AI Chatbot & Conversational Automation Engineering | Neatline",
        description:
            "Production AI chatbots and conversational agents for website and WhatsApp. Grounded RAG, instant CRM sync, and direct senior engineer collaboration.",
        images: ["https://neatline.dev/og-banner.png"],
    },
};

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Service",
            "@id": "https://neatline.dev/ai-chatbot-development#service",
            name: "AI Chatbot & Conversational Automation Engineering",
            provider: {
                "@type": "Organization",
                name: "Neatline",
                url: "https://neatline.dev",
            },
            serviceType: "Conversational AI and Business Automation",
            areaServed: "Worldwide",
            description:
                "Custom AI chatbots and conversational automation for websites, WhatsApp Business, and CRMs. Features docs-grounded vector RAG on verified company documents, strict escalation fallback, automated calendar booking, and 100% client source code ownership.",
            offers: {
                "@type": "AggregateOffer",
                priceCurrency: "USD",
                lowPrice: "150",
                highPrice: "1600",
                offerCount: "3",
                url: "https://neatline.dev/ai-chatbot-development",
            },
            hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Conversational AI Engineering Sprints",
                itemListElement: [
                    {
                        "@type": "Offer",
                        itemOffered: {
                            "@type": "Service",
                            name: "Starter Assistant Sprint",
                            description: "Focused single-channel AI assistant for website or WhatsApp with vector RAG knowledge base, lead qualification, and 14-day warranty.",
                        },
                        price: "150",
                        priceCurrency: "USD",
                    },
                    {
                        "@type": "Offer",
                        itemOffered: {
                            "@type": "Service",
                            name: "Growth Automation Sprint",
                            description: "Dual-channel conversational automation across website and WhatsApp with real-time calendar booking, two-way CRM sync, and human escalation.",
                        },
                        price: "750",
                        priceCurrency: "USD",
                    },
                    {
                        "@type": "Offer",
                        itemOffered: {
                            "@type": "Service",
                            name: "Enterprise Agent Architecture",
                            description: "Multi-agent systems with private database querying, custom admin dashboards, and dedicated engineering retainers.",
                        },
                        price: "1600",
                        priceCurrency: "USD",
                    },
                ],
            },
        },
        {
            "@type": "FAQPage",
            "@id": "https://neatline.dev/ai-chatbot-development#faq",
            mainEntity: [
                {
                    "@type": "Question",
                    name: "How do you keep the AI chatbot from inventing fake prices or policies?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "I configure Retrieval-Augmented Generation (RAG) with strict out-of-scope rules. Every message searches your verified company docs first, and the model is instructed to reply only from retrieved context or escalate cleanly to your human team.",
                    },
                },
                {
                    "@type": "Question",
                    name: "Can you connect it to our WhatsApp Business account?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Yes. I integrate the official Meta WhatsApp Business Cloud API—handling webhook setup, approved templates, interactive buttons, and CRM syncing.",
                    },
                },
                {
                    "@type": "Question",
                    name: "Do I own the full source code and data?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Yes, 100%. Unlike SaaS chatbot builders that lock your conversation data, prompts, and flows into their proprietary platform, Neatline delivers clean, documented source code directly to your repository.",
                    },
                },
            ],
        },
    ],
};

export default function AIChatbotDevelopmentPage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <AIChatbotLanding />
        </>
    );
}
