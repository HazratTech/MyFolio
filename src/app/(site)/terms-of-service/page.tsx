import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Terms of Service | Neatline",
    description: "Read the website usage and client software sprint terms for Neatline, operated by Hazrat Ummar Shaikh.",
    alternates: {
        canonical: "/terms-of-service",
    },
};

export default function TermsOfService() {
    return (
        <main className="container mx-auto px-6 py-24 max-w-4xl">
            <h1 className="text-4xl font-bold mb-8 font-heading">Terms of Service</h1>
            <div className="prose prose-invert max-w-none space-y-6 text-muted-foreground">
                <p>Last updated: December 22, 2026</p>

                <section>
                    <h2 className="text-2xl font-bold text-foreground mb-4">1. Operator &amp; Scope</h2>
                    <p>
                        Neatline (<code className="text-xs">neatline.dev</code>) is an independent software engineering practice operated by Hazrat Ummar Shaikh in India. By browsing this website or submitting a project inquiry, you agree to these Terms of Service and applicable Indian law.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-bold text-foreground mb-4">2. Client Software Sprints &amp; IP Ownership</h2>
                    <p>
                        Custom software projects, milestone schedules, deliverables, and pricing are governed by the written scope agreed before work begins:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 mt-2">
                        <li><strong>Source Code Ownership:</strong> Upon settlement of agreed milestone invoices, 100% ownership and repository access for custom code written specifically for your project transfers to you (excluding pre-existing open-source libraries under their respective licenses).</li>
                        <li><strong>Milestone Verification &amp; Warranties:</strong> Each delivered sprint includes post-launch bug-fix support matching the commissioned tier (14-day, 30-day, or 60-day warranty as stated in scope) for defects in delivered code.</li>
                        <li><strong>Store Submissions:</strong> Apple App Store and Google Play approvals are decided solely by Apple Inc. and Google LLC; Neatline provides technical review fixes at no extra charge for code issues.</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-2xl font-bold text-foreground mb-4">3. Website Content &amp; Estimates</h2>
                    <p>
                        Portfolio write-ups, cost estimator figures, and landing pages on <code className="text-xs">neatline.dev</code> are owned by Neatline and provided for informational scoping only. Final fixed quotes and timelines are confirmed in writing after discovery. Automated scraping or abusive requests against inquiry endpoints are prohibited.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-bold text-foreground mb-4">4. Limitation of Liability</h2>
                    <p>
                        To the maximum extent permitted by applicable law, Hazrat Ummar Shaikh / Neatline is not liable for indirect, incidental, or consequential damages arising from website usage or third-party infrastructure outages (such as cloud providers, app stores, or upstream LLM APIs). Liability on paid client engagements is capped at fees paid under the relevant milestone.
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-bold text-foreground mb-4">5. Governing Law &amp; Contact</h2>
                    <p>
                        These terms are governed by the laws of India. Questions regarding these terms or client contracts can be sent directly to{" "}
                        <a href="mailto:support@neatline.dev" className="text-primary hover:underline">
                            support@neatline.dev
                        </a>{" "}
                        or via the contact form on this website.
                    </p>
                </section>
            </div>
        </main>
    );
}
