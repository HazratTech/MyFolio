import type { Metadata } from "next";
import { ServicesLanding } from "@/components/sections/ServicesLanding";

export const metadata: Metadata = {
    title: "Software Engineering Services & Sprints | Neatline",
    description: "Commission production native mobile applications, deterministic AI chatbots, custom Discord bot infrastructure, and scalable backend APIs with 100% source code ownership.",
    alternates: {
        canonical: "https://neatline.dev/services",
    },
    openGraph: {
        title: "Software Engineering Services & Sprints | Neatline",
        description: "Commission production native mobile apps, scalable backend APIs, custom Discord infrastructure, and AI automations with transparent milestone sprints.",
        url: "https://neatline.dev/services",
        images: [
            {
                url: "https://neatline.dev/og-banner.png",
                width: 1200,
                height: 630,
                alt: "Neatline Software Engineering Services & Sprints",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Software Engineering Services & Sprints | Neatline",
        description: "Commission production native mobile apps, scalable backend APIs, custom Discord infrastructure, and AI automations with transparent milestone sprints.",
        images: ["https://neatline.dev/og-banner.png"],
    },
};

const servicesSchema = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebPage",
            "@id": "https://neatline.dev/services#webpage",
            "url": "https://neatline.dev/services",
            "name": "Software Engineering Services & Sprints | Neatline",
            "description": "Production native mobile apps, scalable backend APIs, custom Discord infrastructure, and AI automations with transparent milestone sprints.",
            "isPartOf": {
                "@id": "https://neatline.dev/#website"
            },
            "about": {
                "@id": "https://neatline.dev/#organization"
            }
        },
        {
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
                    "name": "Services",
                    "item": "https://neatline.dev/services"
                }
            ]
        }
    ]
};

export default function ServicesPage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesSchema) }}
            />
            <ServicesLanding />
        </>
    );
}
