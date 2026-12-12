import dbConnect from "@/lib/db";
import Lead from "@/models/Lead";
import { qualifyAndExtractLead, RawLeadCandidate } from "@/lib/lead-ai";
import { sendLiveSignalAlerts, RedditLeadAlertItem } from "@/lib/discord";
import { buildRedditDmUrl, scanRedditJobs } from "@/lib/reddit-scraper";
import { fetchMultiPlatformCandidates } from "@/lib/multi-platform-scraper";

interface UnifiedCandidate {
  keyUrl: string;
  candidate: RawLeadCandidate;
  sourceLabel: string;
  authorLabel: string;
  postedAt: string;
  ageLabel: string;
  budget: string;
  dmUrl?: string;
}

export async function runUnifiedLiveSignalScan(options?: {
  maxAgeHours?: number;
  maxNewToQualify?: number;
}) {
  await dbConnect();
  const maxAgeHours = options?.maxAgeHours ?? 6;
  const maxNewToQualify = options?.maxNewToQualify ?? 20;

  const [redditRes, multiCandidates] = await Promise.all([
    scanRedditJobs({
      maxAgeHours,
      limitPerSub: 25,
      strictCategory: true,
    }).catch((err) => {
      console.warn("Reddit live scan error:", err);
      return { posts: [], sourceUsed: "error" };
    }),
    fetchMultiPlatformCandidates({
      platforms: [
        "hackernews",
        "github-bounties",
        "freelancer",
        "mastodon",
        "weworkremotely",
        "himalayas",
        "job-boards",
      ],
    }).catch((err) => {
      console.warn("Multi-platform live scan error:", err);
      return [];
    }),
  ]);

  const unifiedMap = new Map<string, UnifiedCandidate>();

  for (const post of redditRes.posts) {
    if (!post.sourceUrl || unifiedMap.has(post.sourceUrl)) continue;
    unifiedMap.set(post.sourceUrl, {
      keyUrl: post.sourceUrl,
      candidate: {
        rawText: `${post.title}\n\n${post.selftext}`.slice(0, 2000),
        author: post.author,
        source: `Reddit r/${post.subreddit}`,
        sourceUrl: post.sourceUrl,
        extractedEmail: post.extractedEmail,
        defaultCategory: post.categoryHint,
        rawTitle: post.title,
        budget: post.budget,
      },
      sourceLabel: `r/${post.subreddit}`,
      authorLabel: `u/${post.author}`,
      postedAt: post.postedAt,
      ageLabel: post.ageLabel,
      budget: post.budget || "Contract",
      dmUrl: buildRedditDmUrl(post.author, `Re: ${post.categoryHint} build`),
    });
  }

  for (const m of multiCandidates) {
    if (!m.sourceUrl || unifiedMap.has(m.sourceUrl)) continue;

    unifiedMap.set(m.sourceUrl, {
      keyUrl: m.sourceUrl,
      candidate: {
        rawText: m.rawText,
        author: m.author,
        source: m.source,
        sourceUrl: m.sourceUrl,
        extractedEmail: m.extractedEmail,
        defaultCategory: m.defaultCategory,
        rawCompany: m.rawCompany,
        rawTitle: m.rawTitle || m.title,
        rawTags: m.rawTags,
        budget: m.budget,
      },
      sourceLabel: m.source,
      authorLabel: m.author,
      postedAt: m.postedAt,
      ageLabel: m.ageLabel,
      budget: m.budget || "Contract",
    });
  }

  const allUrls = Array.from(unifiedMap.keys());
  if (allUrls.length === 0) {
    return {
      success: true,
      redditSourceUsed: redditRes.sourceUsed,
      scannedReddit: redditRes.posts.length,
      scannedMultiPlatform: multiCandidates.length,
      evaluatedFresh: 0,
      addedCount: 0,
      discordNotified: 0,
    };
  }

  const existingDocs = await Lead.find(
    { sourceUrl: { $in: allUrls } },
    { sourceUrl: 1 }
  ).lean();
  const existingSet = new Set(existingDocs.map((d: any) => d.sourceUrl));

  // Prioritize newest signals (sort by postedAt descending) and cap AI qualification calls per tick
  const freshList = Array.from(unifiedMap.values())
    .filter((item) => !existingSet.has(item.keyUrl))
    .sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt))
    .slice(0, maxNewToQualify);

  const newLeadsToInsert: any[] = [];
  const discordAlerts: RedditLeadAlertItem[] = [];

  const CHUNK_SIZE = 5;
  for (let i = 0; i < freshList.length; i += CHUNK_SIZE) {
    const chunk = freshList.slice(i, i + CHUNK_SIZE);
    const results = await Promise.all(
      chunk.map(async (item) => {
        const qualified = await qualifyAndExtractLead(item.candidate);
        if (!qualified) return null;

        const dmText =
          qualified.dmPitch ||
          qualified.body ||
          `Hi ${item.authorLabel}, saw your post on ${item.sourceLabel}. Happy to help build this at RelayWorks (https://relayworks.dev | Telegram: @hazratummar).`;

        const isReddit = item.sourceLabel.startsWith("r/");
        const email = item.candidate.extractedEmail || "";

        return {
          doc: {
            title: `${qualified.category} · ${qualified.company}`,
            company: qualified.company,
            category: qualified.category,
            decisionMaker: qualified.decisionMaker,
            email,
            source: item.candidate.source,
            sourceUrl: item.keyUrl,
            status: "New" as const,
            score: qualified.score,
            confidence: email ? ("High" as const) : ("Medium" as const),
            painSignal: qualified.painSignal,
            techStack: qualified.techStack,
            budget: item.budget || qualified.engagementType,
            engagementType: qualified.engagementType,
            experienceReq: "No Years Req (Portfolio-Driven)",
            redditAuthor: isReddit ? item.candidate.author : "",
            subreddit: item.sourceLabel,
            postedAt: new Date(item.postedAt || Date.now()),
            dmPitch: dmText,
            personalizedEmail: {
              subject: qualified.subject,
              body: qualified.body,
              modelUsed: qualified.modelUsed,
            },
            notes: `Auto-captured from ${item.sourceLabel} (${item.ageLabel}).`,
          },
          alert: {
            company: qualified.company,
            category: qualified.category,
            subreddit: item.sourceLabel,
            redditAuthor: item.authorLabel,
            sourceUrl: item.keyUrl,
            dmUrl: isReddit
              ? buildRedditDmUrl(item.candidate.author, qualified.subject, dmText)
              : undefined,
            email: email || undefined,
            budget: item.budget || qualified.engagementType,
            painSignal: qualified.painSignal,
            dmPitch: dmText,
            score: qualified.score,
            postedAt: item.postedAt,
          } satisfies RedditLeadAlertItem,
        };
      })
    );

    for (const r of results) {
      if (!r) continue;
      newLeadsToInsert.push(r.doc);
      discordAlerts.push(r.alert);
    }
  }

  if (newLeadsToInsert.length > 0) {
    await Lead.insertMany(newLeadsToInsert, { ordered: false }).catch((e) => {
      console.warn("Partial live-signal insert warning:", e.message);
    });
    await sendLiveSignalAlerts(discordAlerts);
  }

  return {
    success: true,
    redditSourceUsed: redditRes.sourceUsed,
    scannedReddit: redditRes.posts.length,
    scannedMultiPlatform: multiCandidates.length,
    evaluatedFresh: freshList.length,
    addedCount: newLeadsToInsert.length,
    discordNotified: discordAlerts.length,
  };
}
