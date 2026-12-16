import { Contact } from "@/components/sections/Contact";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Contact Our Engineering Team | Neatline",
    description: "Get in touch directly with lead engineer Hazrat Ummar Shaikh at Neatline. Inquire about custom native mobile apps, backend microservices, and automation sprints.",
    alternates: {
        canonical: "https://neatline.dev/contact",
    },
    openGraph: {
        title: "Contact Neatline | Lead Software Engineer",
        description: "Direct discovery and sprint inquiries for custom mobile apps, cloud backends, and Discord platform automations.",
        url: "https://neatline.dev/contact",
        type: "website",
        images: [
            {
                url: "https://neatline.dev/og-banner.png",
                width: 1200,
                height: 630,
                alt: "Contact Neatline",
            }
        ]
    },
    twitter: {
        card: "summary_large_image",
        title: "Contact Our Engineering Team | Neatline",
        description: "Get in touch directly with lead engineer Hazrat Ummar Shaikh at Neatline.",
        images: ["https://neatline.dev/og-banner.png"],
    }
};

const contactSchema = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "ContactPage",
            "@id": "https://neatline.dev/contact#webpage",
            "url": "https://neatline.dev/contact",
            "name": "Contact Our Engineering Team | Neatline",
            "description": "Direct engineering inquiries for custom mobile applications, cloud backend architectures, and Discord platform automations.",
            "isPartOf": {
                "@id": "https://neatline.dev/#website"
            },
            "about": {
                "@id": "https://neatline.dev/#organization"
            },
            "mainEntity": {
                "@id": "https://neatline.dev/about#person"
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
                    "name": "Contact",
                    "item": "https://neatline.dev/contact"
                }
            ]
        }
    ]
};

export default function ContactPage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
            />
            <Contact />
        </>
    );
}
