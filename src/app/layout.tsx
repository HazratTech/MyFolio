import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { GoogleAdSense } from "@/components/analytics/GoogleAdSense";
import { FacebookPixelRouteTracker } from "@/components/analytics/FacebookPixel";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { LiveChatWidget } from "@/components/chat/LiveChatWidget";
import { cn } from "@/lib/utils";
import Script from "next/script";
import { Suspense } from "react";
import { TopProgressBar } from "@/components/layout/TopProgressBar";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  metadataBase: new URL("https://neatline.dev"),
  alternates: {
    canonical: "https://neatline.dev",
  },
  title: "Neatline — Production Mobile Apps, Scalable Backends & AI Systems",
  description: "Work directly with senior engineer Hazrat Ummar Shaikh. We engineer production-grade Android & KMP mobile apps, resilient cloud backends, and custom automations with verified code and transparent sprint milestones.",
  keywords: [
    "Neatline",
    "Production Mobile Apps",
    "Native Android App Developer",
    "Hire Kotlin Developer",
    "Kotlin Multiplatform Consulting",
    "SwiftUI iOS App Development",
    "Kotlin Spring Boot Backend Development",
    "FastAPI Microservices",
    "Discord Bot Development",
    "Hazrat Ummar Shaikh"
  ],
  authors: [{ name: "Neatline", url: "https://neatline.dev" }],
  creator: "Neatline",
  icons: {
    icon: [
      { url: '/favicon-brand.ico' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  other: {
    "google-adsense-account": "ca-pub-2489956198626091"
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://neatline.dev",
    title: "Neatline — Production Mobile Apps & Scalable Systems",
    description: "From offline-first Android apps to high-concurrency cloud backends, we build and ship software that scales. Work directly with senior engineer Hazrat Ummar Shaikh — zero agency bloat, 100% verified code.",
    siteName: "Neatline",
    images: [
      {
        url: "https://neatline.dev/og-banner.png",
        width: 1200,
        height: 630,
        alt: "Neatline — Production Mobile Apps, Scalable Backends & AI Systems",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Neatline — Production Mobile Apps & Scalable Systems",
    description: "Offline-first Android & KMP mobile apps, scalable cloud backends, and custom automations. Work directly with senior engineer Hazrat Ummar Shaikh.",
    images: ["https://neatline.dev/og-banner.png"],
    creator: "@ihazratummar9",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://neatline.dev/#website",
      "url": "https://neatline.dev",
      "name": "Neatline",
      "description": "Production Software Engineering Studio — Mobile Apps, Cloud Backends & Automations",
      "publisher": {
        "@id": "https://neatline.dev/#organization"
      }
    },
    {
      "@type": "Organization",
      "@id": "https://neatline.dev/#organization",
      "name": "Neatline",
      "alternateName": [
        "Neatline",
        "neatline.dev",
        "Neatline Studio"
      ],
      "url": "https://neatline.dev",
      "logo": {
        "@type": "ImageObject",
        "url": "https://neatline.dev/icon.png"
      },
      "image": "https://neatline.dev/og-banner.png",
      "description": "Software engineering studio specializing in production native mobile apps (Android, iOS & KMP), high-throughput backend microservices (Spring Boot & FastAPI), and custom business automation.",
      "founder": {
        "@type": "Person",
        "name": "Hazrat Ummar Shaikh",
        "jobTitle": "Lead Software Engineer & Founder",
        "url": "https://neatline.dev/about",
        "sameAs": [
          "https://github.com/ihazratummar",
          "https://www.linkedin.com/in/hazrat-ummar-shaikh/",
          "https://x.com/ihazratummar9"
        ]
      },
      "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "Customer Support & Engineering",
        "email": "support@neatline.dev",
        "url": "https://neatline.dev/contact"
      },
      "sameAs": [
        "https://github.com/ihazratummar",
        "https://www.linkedin.com/in/hazrat-ummar-shaikh/",
        "https://x.com/ihazratummar9",
        "https://play.google.com/store/apps/dev?id=8511073495389394372"
      ],
      "knowsAbout": [
        "Android Development",
        "iOS Development",
        "Kotlin Multiplatform",
        "Spring Boot",
        "FastAPI",
        "Discord Bot Development",
        "AI Chatbots",
        "PostgreSQL",
        "MongoDB"
      ],
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Software Engineering Capabilities",
        "itemListElement": [
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "Native Mobile App Development",
              "url": "https://neatline.dev/mobile-app-development",
              "description": "Production Native Android and iOS apps with local-first delta-sync."
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "Custom Discord Bot Development",
              "url": "https://neatline.dev/discord-bot",
              "description": "High-concurrency Discord automation, tickets, economy, and payments."
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "AI Chatbot Development",
              "url": "https://neatline.dev/ai-chatbot-development",
              "description": "Grounded conversational assistants with RAG vector search and CRM sync."
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "High-Throughput Backend & Microservices",
              "url": "https://neatline.dev/services",
              "description": "Scalable REST and WebSocket microservices in Spring Boot, Ktor, and FastAPI."
            }
          }
        ]
      }
    }
  ]
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://minio-api.hazratdev.top" />
        <link rel="dns-prefetch" href="https://minio-api.hazratdev.top" />
        {/* AI Agent / LLM Discoverability */}
        <link rel="describedby" href="https://neatline.dev/llms.txt" type="text/plain" title="LLM Site Manifest" />
        <link rel="alternate" href="https://neatline.dev/llms-full.txt" type="text/plain" title="LLM Full Technical Manifest" />
      </head>
      <body
        className={cn(
          "min-h-screen bg-[#fafaf9] text-slate-900 font-sans antialiased",
          inter.variable,
          outfit.variable
        )}
      >
        <Script
          id="google-tag-manager"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-N5GM8WR2"
          strategy="beforeInteractive"
        />
        <Script
          id="google-tag-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());`,
          }}
        />
        {/* Facebook Meta Pixel - Non-blocking afterInteractive */}
        <Script
          id="meta-pixel"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window, document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init', '27768790286073986');fbq('track', 'PageView');`,
          }}
        />
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=27768790286073986&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <GoogleAnalytics gaId="GTM-N5GM8WR2" />
        <GoogleAdSense />
        <FacebookPixelRouteTracker />
        <Suspense fallback={null}>
          <TopProgressBar />
        </Suspense>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <LiveChatWidget />
        <CookieConsent />
      </body>
    </html>
  );
}
