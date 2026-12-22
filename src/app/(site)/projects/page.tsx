import { Projects } from "@/components/sections/Projects";
import type { Metadata } from "next";
import dbConnect from "@/lib/db";
import Project from "@/models/Project";
import Comment from "@/models/Comment";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Shipped Software & Engineering Systems | Neatline",
    description: "Browse my software portfolio: native mobile apps (Kotlin/Compose, SwiftUI, KMP), backend APIs, and custom Discord automation by Hazrat Ummar Shaikh.",
    alternates: {
        canonical: "https://neatline.dev/projects",
    },
    openGraph: {
        title: "Shipped Software & Engineering Systems | Neatline",
        description: "Commercial native mobile apps, backend microservices, and Discord platform automations engineered by Hazrat Ummar Shaikh.",
        url: "https://neatline.dev/projects",
        type: "website",
        images: [
            {
                url: "https://neatline.dev/og-banner.png",
                width: 1200,
                height: 630,
                alt: "Neatline Projects Portfolio",
            }
        ]
    },
    twitter: {
        card: "summary_large_image",
        title: "Shipped Software & Engineering Systems | Neatline",
        description: "Commercial native mobile apps, backend microservices, and Discord platform automations.",
        images: ["https://neatline.dev/og-banner.png"],
    }
};

const projectsSchema = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "CollectionPage",
            "@id": "https://neatline.dev/projects#webpage",
            "url": "https://neatline.dev/projects",
            "name": "Shipped Software & Engineering Systems | Neatline",
            "description": "Commercial software portfolio: production native mobile apps, scalable backend microservices, and high-concurrency Discord platform automations.",
            "isPartOf": {
                "@id": "https://neatline.dev/#website"
            },
            "about": {
                "@id": "https://neatline.dev/#organization"
            },
            "creator": {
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
                    "name": "Projects",
                    "item": "https://neatline.dev/projects"
                }
            ]
        }
    ]
};

export default async function ProjectsPage() {
    let initialProjects: any[] = [];
    try {
        await dbConnect();
        const projects = await Project.find({}).sort({ id: 1 }).lean();
        initialProjects = await Promise.all(
            projects.map(async (project: any) => {
                const count = await Comment.countDocuments({ projectId: project._id.toString() });
                return {
                    ...JSON.parse(JSON.stringify(project)),
                    commentCount: count,
                };
            })
        );
    } catch (error) {
        console.error("Failed to preload projects:", error);
    }

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(projectsSchema) }}
            />
            <Projects initialProjects={initialProjects} />
        </>
    );
}
