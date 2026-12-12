import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Post from "@/models/Post";

const BOT_USER_AGENT_RE =
    /bot|crawl|spider|slurp|mediapartners|headless|phantom|playwright|puppeteer|selenium|curl|wget|python|axios|node-fetch|go-http-client|java|php|ruby|scrapy|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|statuscake|ahrefs|semrush|mj12bot|dotbot|bytespider|gptbot|chatgpt|claudebot|anthropic|perplexity|facebookexternalhit|twitterbot|linkedinbot|discordbot|slackbot|whatsapp|telegrambot|applebot|yandex|baidu|bingpreview|google-inspectiontool|googleother/i;

function isLikelyBotRequest(req: NextRequest): boolean {
    const ua = req.headers.get("user-agent") || "";
    if (!ua.trim() || BOT_USER_AGENT_RE.test(ua)) {
        return true;
    }
    const purpose = req.headers.get("purpose") || req.headers.get("sec-purpose") || "";
    if (/prefetch|preview/i.test(purpose)) {
        return true;
    }
    return false;
}

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
    try {
        await dbConnect();
        const { slug } = params;

        const isBot = isLikelyBotRequest(req);

        // Server-side unique human view tracking via cookies
        const cookieStore = req.cookies;
        const viewedPostsCookie = cookieStore.get('viewed_posts');
        let viewedPosts: string[] = [];
        if (viewedPostsCookie?.value) {
            try {
                viewedPosts = JSON.parse(viewedPostsCookie.value);
            } catch (e) {}
        }

        const hasViewed = viewedPosts.includes(slug);
        let post;

        if (!isBot && !hasViewed) {
            post = await Post.findOneAndUpdate(
                { slug },
                { $inc: { views: 1 } }, // Increment human view count only
                { new: true }
            );
        } else {
            post = await Post.findOne({ slug });
        }

        if (!post) {
            return NextResponse.json({ error: "Post not found" }, { status: 404 });
        }

        const response = NextResponse.json(post);

        if (!isBot && !hasViewed) {
            viewedPosts.push(slug);
            // Keep array size manageable
            if (viewedPosts.length > 50) {
                viewedPosts.shift();
            }
            response.cookies.set('viewed_posts', JSON.stringify(viewedPosts), {
                maxAge: 60 * 60 * 24 * 365, // 1 year
                httpOnly: true,
                path: '/',
            });
        }

        return response;
    } catch (error) {
        console.error("Failed to fetch post:", error);
        return NextResponse.json({ error: "Failed to fetch post" }, { status: 500 });
    }
}

import Redirect from "@/models/Redirect";

export async function PUT(req: NextRequest, { params }: { params: { slug: string } }) {
    try {
        await dbConnect();
        const { slug } = params;
        const body = await req.json();

        // If slug is changing, automatically push the previous slug so old backlinks never 404
        if (body.slug && body.slug !== slug) {
            await Post.findOneAndUpdate(
                { slug },
                { $addToSet: { previousSlugs: slug } }
            );
        }

        const post = await Post.findOneAndUpdate({ slug }, body, { new: true });

        if (!post) {
            return NextResponse.json({ error: "Post not found" }, { status: 404 });
        }

        return NextResponse.json(post);
    } catch (error) {
        console.error("Failed to update post:", error);
        return NextResponse.json({ error: "Failed to update post" }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest, { params }: { params: { slug: string } }) {
    try {
        await dbConnect();
        const { slug } = params;

        const post = await Post.findOneAndDelete({ slug });

        if (!post) {
            return NextResponse.json({ error: "Post not found" }, { status: 404 });
        }

        // Automatically preserve inbound backlinks by redirecting deleted slug to /blog
        await Redirect.findOneAndUpdate(
            { source: slug },
            { source: slug, destination: "/blog", permanent: true },
            { upsert: true }
        ).catch(() => {});

        return NextResponse.json({ message: "Post deleted successfully" });
    } catch (error) {
        console.error("Failed to delete post:", error);
        return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
    }
}
