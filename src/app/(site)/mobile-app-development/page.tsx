import type { Metadata } from "next";
import { MobileAppLanding } from "@/components/sections/MobileAppLanding";

export const metadata: Metadata = {
    title: "Native Mobile App Development (Android & iOS) | Neatline",
    description:
        "High-performance native mobile app development in Kotlin, Jetpack Compose, SwiftUI, and Kotlin Multiplatform (KMP). Offline-first architecture, background delta sync, and scalable Kotlin Spring Boot backends.",
    alternates: {
        canonical: "https://neatline.dev/mobile-app-development",
    },
    keywords: [
        "native android app developer",
        "hire kotlin jetpack compose developer",
        "swiftui ios app developer",
        "kotlin multiplatform app development",
        "offline first mobile app developer",
        "custom mobile app development services",
        "compose multiplatform development",
        "kotlin spring boot backend developer",
        "hire mobile app developer",
        "b2b mobile app development"
    ],
    openGraph: {
        title: "Native Mobile App Development Services (Android, iOS & KMP) | Neatline",
        description:
            "Custom native mobile applications built for offline-first reliability and smooth 60FPS UI. Direct 1-on-1 collaboration with Hazrat Ummar Shaikh.",
        url: "https://neatline.dev/mobile-app-development",
        images: [
            {
                url: "https://neatline.dev/og-banner.png",
                width: 1200,
                height: 630,
                alt: "Native Mobile App Development Services | Neatline",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Native Mobile App Development Services | Neatline",
        description:
            "Production native Android (Kotlin/Compose) and iOS (SwiftUI) mobile engineering backed by Kotlin Spring Boot systems.",
        images: ["https://neatline.dev/og-banner.png"],
    },
};

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Service",
            "@id": "https://neatline.dev/mobile-app-development#service",
            name: "Native Mobile App Development Services",
            serviceType: "Mobile Application Development",
            description:
                "Production native mobile app development in Kotlin, Jetpack Compose, SwiftUI, and Kotlin Multiplatform (KMP) with offline-first Room database delta sync and Kotlin Spring Boot server infrastructure.",
            provider: {
                "@type": "Organization",
                name: "Neatline",
                url: "https://neatline.dev",
                logo: "https://neatline.dev/logo-brand.png",
            },
            areaServed: "Worldwide",
            hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Mobile App Development Packages",
                itemListElement: [
                    {
                        "@type": "Offer",
                        itemOffered: {
                            "@type": "Service",
                            name: "Native Android MVP",
                            description:
                                "100% Native Kotlin & Jetpack Compose, local Room database offline storage, REST API sync, and 14-day bug warranty.",
                        },
                        price: "350.00",
                        priceCurrency: "USD",
                    },
                    {
                        "@type": "Offer",
                        itemOffered: {
                            "@type": "Service",
                            name: "Android & iOS Native Suite",
                            description:
                                "Jetpack Compose (Android) + SwiftUI (iOS) powered by Kotlin Multiplatform (KMP/CMP), offline delta sync engine, in-app purchases, and 30-day post-launch warranty.",
                        },
                        price: "1290.00",
                        priceCurrency: "USD",
                    },
                    {
                        "@type": "Offer",
                        itemOffered: {
                            "@type": "Service",
                            name: "Complete Mobile + Backend System",
                            description:
                                "Dual-platform mobile client with custom Kotlin/FastAPI backend APIs, PostgreSQL, MongoDB, WebSockets, Docker CI/CD, and 60-day post-launch warranty.",
                        },
                        price: "2500.00",
                        priceCurrency: "USD",
                    },
                ],
            },
        },
        {
            "@type": "BreadcrumbList",
            itemListElement: [
                {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: "https://neatline.dev",
                },
                {
                    "@type": "ListItem",
                    position: 2,
                    name: "Services",
                    item: "https://neatline.dev/services",
                },
                {
                    "@type": "ListItem",
                    position: 3,
                    name: "Mobile App Development",
                    item: "https://neatline.dev/mobile-app-development",
                },
            ],
        },
        {
            "@type": "FAQPage",
            "@id": "https://neatline.dev/mobile-app-development#faq",
            mainEntity: [
                {
                    "@type": "Question",
                    name: "Why use Kotlin Multiplatform (KMP/CMP) + SwiftUI instead of Flutter or React Native?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Flutter draws its own custom UI canvas while React Native bridges JS calls at runtime. Kotlin Multiplatform lets me write 100% native UI in Jetpack Compose on Android and SwiftUI on iOS while sharing business logic, database queries, and network sync cleanly in Kotlin.",
                    },
                },
                {
                    "@type": "Question",
                    name: "How does the offline-first architecture handle data sync conflicts?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "I use local-first SQLite/Room storage where entries save immediately with local timestamps and mutation logs. Once connectivity returns, a background Delta Sync worker pushes updates to the backend with field-level conflict rules so field entries aren't lost.",
                    },
                },
                {
                    "@type": "Question",
                    name: "Do you guarantee Apple App Store and Google Play Store approval?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Apple's and Google's review teams make the final approval decision. Every mobile build includes full store submission prep (privacy manifests, icons, signing keys) plus free code revisions and resubmissions to resolve any technical review feedback.",
                    },
                },
                {
                    "@type": "Question",
                    name: "Do I receive 100% ownership of the source code and IP?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Yes, completely. Upon milestone completion, source repositories (Android, iOS, and Backend) and CI/CD scripts transfer directly to your organization's GitHub/GitLab account.",
                    },
                },
                {
                    "@type": "Question",
                    name: "Can you build the backend APIs as well as the mobile apps?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Yes. I build full-stack mobile backends using Kotlin Ktor, Python FastAPI, Spring Boot, PostgreSQL/MongoDB, and Docker—so your client and API are built cleanly by the same engineer.",
                    },
                },
                {
                    "@type": "Question",
                    name: "How are project milestones and payments structured?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Projects are divided into 3 transparent milestones: 1) Architecture & UI Prototypes (30%), 2) Core Feature Development & Offline Sync (40%), and 3) Final Store Release & Source Transfer (30%). You review working test builds before releasing milestone funds.",
                    },
                },
            ],
        },
    ],
};

export default function MobileAppPage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <MobileAppLanding />
        </>
    );
}
