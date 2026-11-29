import dbConnect from "@/lib/db";
import OutreachConfig, {
  IOutreachConfig,
  OutreachChannel,
} from "@/models/OutreachConfig";
import OutreachLog from "@/models/OutreachLog";
import Partner from "@/models/Partner";
import Lead from "@/models/Lead";
import { sendZohoEmail } from "@/lib/zoho-mail";
import {
  extractAgencyEmail,
  generateAndSavePartnerPitch,
  scrapeWebsite,
} from "@/lib/partner-pitch";
import {
  qualifyAndExtractLead,
  RawLeadCandidate,
  extractValidEmail,
  stripHtmlKeepNewlines,
} from "@/lib/lead-ai";
import { fetchMultiPlatformCandidates } from "@/lib/multi-platform-scraper";
import { scanRedditJobs, buildRedditDmUrl } from "@/lib/reddit-scraper";
import { sendOutreachDigestWebhook, sendRedditLeadAlerts } from "@/lib/discord";

const BLOCKED_AUTO_EMAIL =
  /^(jobs|careers|apply|talent|recruiting|recruitment|hr|noreply|no-reply|donotreply|mailer-daemon|postmaster)@/i;
const GENERIC_AGENCY_INBOX =
  /^(hello|info|contact|hi|support|team|admin|sales|office|work|inquiries|enquiry)@/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";

function getTodayUtc(): string {
  return new Date().toISOString().split("T")[0];
}

export function isValidSendableEmail(email?: string | null): boolean {
  const e = (email || "").trim().toLowerCase();
  if (!e || !EMAIL_REGEX.test(e)) return false;
  if (BLOCKED_AUTO_EMAIL.test(e)) return false;
  if (/example\.com|sentry\.|wixpress\.|shopify\.com/i.test(e)) return false;
  return true;
}

export async function ensureOutreachConfig(
  channel: OutreachChannel
): Promise<IOutreachConfig & { _id: any }> {
  await dbConnect();
  const today = getTodayUtc();
  let config = await OutreachConfig.findOne({ channel });

  if (!config) {
    config = await OutreachConfig.create({
      channel,
      enabled: false,
      dailyLimit: channel === "partners" ? 15 : 10,
      minDelaySeconds: 60,
      maxDelaySeconds: 180,
      weekdaysOnly: false,
      sendWindowStartUtc: 0,
      sendWindowEndUtc: 24,
      skipGenericPartnerInboxes: false,
      autoHarvestEnabled: true,
      sentTodayCount: 0,
      sentTodayDate: today,
    });
  } else if (config.sentTodayDate !== today) {
    config.sentTodayDate = today;
    config.sentTodayCount = 0;
    await config.save();
  }

  return config;
}

async function harvestNewShopifyPartners(maxNew = 12): Promise<{
  added: number;
  pitchesPrepared: number;
}> {
  const countries = ["US", "CA", "GB", "AU"];
  const pickedCountry = countries[new Date().getUTCDate() % countries.length];
  const dirUrl = `https://www.shopify.com/in/partners/directory/services/store_building?location=${pickedCountry}`;

  let added = 0;
  let pitchesPrepared = 0;

  try {
    const dirRes = await fetch(dirUrl, {
      headers: { "User-Agent": UA },
      signal: AbortSignal.timeout(9000),
    });
    if (dirRes.ok) {
      const dirHtml = await dirRes.text();
      const regex =
        /<a[^>]*href="\/in\/partners\/directory\/partner\/([a-zA-Z0-9_-]+)"[^>]*><span>([^<]+)<\/span><\/a>/g;
      const candidates: {
        handle: string;
        name: string;
        country: string;
        partnerDirectoryUrl: string;
      }[] = [];
      const seen = new Set<string>();
      let match: RegExpExecArray | null;
      while ((match = regex.exec(dirHtml)) !== null) {
        const handle = match[1];
        const name = match[2]?.trim();
        if (handle && name && !seen.has(handle)) {
          seen.add(handle);
          candidates.push({
            handle,
            name,
            country: pickedCountry,
            partnerDirectoryUrl: `https://www.shopify.com/in/partners/directory/partner/${handle}`,
          });
        }
      }

      const existing = await Partner.find(
        { handle: { $in: candidates.map((c) => c.handle) } },
        { handle: 1 }
      ).lean();
      const existingSet = new Set(existing.map((e: any) => e.handle));
      const fresh = candidates
        .filter((c) => !existingSet.has(c.handle))
        .slice(0, maxNew);

      for (const cand of fresh) {
        try {
          const pRes = await fetch(cand.partnerDirectoryUrl, {
            headers: { "User-Agent": UA },
            signal: AbortSignal.timeout(7000),
          });
          if (!pRes.ok) continue;
          const pHtml = await pRes.text();
          const desc =
            (pHtml.match(/<meta\s+name="description"\s+content="([^"]+)"/i) ||
              [])[1] || "";

          const jsonSite = pHtml.match(
            /contactType\\",\\"(?:website|other)\\",\\"contactUrl\\",\\"(https?:\/\/[^\\"]+)\\"/i
          );
          let websiteUrl = jsonSite?.[1]?.replace(/\\u002F/gi, "/").trim();
          if (websiteUrl && /shopify\.com|shopifycdn\.com/i.test(websiteUrl)) {
            websiteUrl = undefined;
          }

          let email = extractAgencyEmail(pHtml);
          if (!email && websiteUrl) {
            const webData = await scrapeWebsite(websiteUrl);
            if (webData?.foundEmail) email = webData.foundEmail;
          }

          const created = await Partner.create({
            name: cand.name,
            handle: cand.handle,
            websiteUrl,
            email,
            partnerDirectoryUrl: cand.partnerDirectoryUrl,
            country: cand.country,
            location: cand.country,
            services: ["Store building"],
            description:
              desc ||
              `${cand.name} is a verified Shopify Partner agency.`,
            status: "New",
            notes: `Auto-harvested from Shopify Directory (${cand.country}).`,
          });
          added += 1;

          if (isValidSendableEmail(created.email)) {
            await generateAndSavePartnerPitch(String(created._id), {
              angle: "white-label",
              model: "gpt-4o",
            });
            pitchesPrepared += 1;
          }
        } catch {
          // Continue next partner
        }
      }
    }
  } catch (err: any) {
    console.warn("Partner auto-harvest error:", err?.message);
  }

  // Also prepare pitches for any existing 'New' partners with valid email missing a pitch (up to 10)
  const unpitched = await Partner.find({
    status: "New",
    email: { $exists: true, $ne: "" },
    $or: [
      { "personalizedPitch.body": { $exists: false } },
      { "personalizedPitch.body": "" },
    ],
  })
    .limit(10)
    .lean();

  for (const p of unpitched) {
    if (!isValidSendableEmail(p.email)) continue;
    try {
      await generateAndSavePartnerPitch(String(p._id), {
        angle: "white-label",
        model: "gpt-4o",
      });
      pitchesPrepared += 1;
    } catch {
      // Skip failure
    }
  }

  return { added, pitchesPrepared };
}

async function harvestNewLeads(): Promise<{ added: number }> {
  const rawCandidates: RawLeadCandidate[] = [];
  const redditMetaByUrl = new Map<
    string,
    { redditAuthor: string; subreddit: string; postedAt: string }
  >();

  // 1. Hacker News Seeking Freelancer
  try {
    const sfRes = await fetch(
      "https://hn.algolia.com/api/v1/search_by_date?query=%22SEEKING%20FREELANCER%22&tags=comment&hitsPerPage=20",
      { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8000) }
    );
    if (sfRes.ok) {
      const sfData = await sfRes.json();
      for (const hit of sfData.hits || []) {
        if (String(hit.parent_id) !== String(hit.story_id)) continue;
        const cleanText = stripHtmlKeepNewlines(hit.comment_text || "");
        if (cleanText.length < 60) continue;
        const realEmail = extractValidEmail(cleanText);
        if (!realEmail) continue;
        rawCandidates.push({
          rawText: cleanText,
          author: hit.author || "hn-user",
          source: "Hacker News Seeking Freelancer",
          sourceUrl: `https://news.ycombinator.com/item?id=${hit.objectID}`,
          extractedEmail: realEmail,
          defaultCategory: "Backend",
        });
      }
    }
  } catch {
    // ignore
  }

  // 2. Multi-Platform Scout + Reddit
  try {
    const [multi, reddit] = await Promise.all([
      fetchMultiPlatformCandidates().catch(() => []),
      scanRedditJobs({ maxAgeHours: 24, limitPerSub: 25, strictCategory: true }).catch(
        () => ({ posts: [] as any[] })
      ),
    ]);

    for (const item of multi.slice(0, 15)) {
      rawCandidates.push(item);
    }
    for (const rp of (reddit.posts || []).slice(0, 12)) {
      redditMetaByUrl.set(rp.sourceUrl, {
        redditAuthor: rp.author,
        subreddit: `r/${rp.subreddit}`,
        postedAt: rp.postedAt,
      });
      rawCandidates.push({
        rawText: `${rp.title}\n\n${rp.selftext}`.slice(0, 1800),
        author: rp.author,
        source: `Reddit r/${rp.subreddit}`,
        sourceUrl: rp.sourceUrl,
        extractedEmail: rp.extractedEmail,
        defaultCategory: rp.categoryHint,
        rawTitle: rp.title,
        budget: rp.budget,
      });
    }
  } catch {
    // ignore
  }

  const urls = rawCandidates.map((c) => c.sourceUrl);
  const existing = await Lead.find(
    { sourceUrl: { $in: urls } },
    { sourceUrl: 1 }
  ).lean();
  const existingSet = new Set(existing.map((e: any) => e.sourceUrl));
  const fresh = rawCandidates
    .filter((c) => !existingSet.has(c.sourceUrl))
    .slice(0, 15);

  let added = 0;
  const redditAlerts: any[] = [];

  for (let i = 0; i < fresh.length; i += 5) {
    const chunk = fresh.slice(i, i + 5);
    const qualifiedList = await Promise.all(
      chunk.map(async (cand) => {
        const qualified = await qualifyAndExtractLead(cand);
        if (!qualified) return null;
        const redditMeta = redditMetaByUrl.get(cand.sourceUrl);
        const doc = {
          title: `${qualified.category} · ${qualified.company}`,
          company: qualified.company,
          category: qualified.category,
          decisionMaker: qualified.decisionMaker,
          email: cand.extractedEmail || "",
          source: cand.source,
          sourceUrl: cand.sourceUrl,
          status: "New" as const,
          score: qualified.score,
          confidence: cand.extractedEmail ? ("High" as const) : ("Medium" as const),
          painSignal: qualified.painSignal,
          techStack: qualified.techStack,
          budget: cand.budget || qualified.engagementType,
          engagementType: qualified.engagementType,
          experienceReq: "No Years Req (Portfolio-Driven)",
          redditAuthor: redditMeta?.redditAuthor || "",
          subreddit: redditMeta?.subreddit || "",
          postedAt: redditMeta?.postedAt ? new Date(redditMeta.postedAt) : new Date(),
          dmPitch: qualified.dmPitch || qualified.body,
          personalizedEmail: {
            subject: qualified.subject,
            body: qualified.body,
            modelUsed: qualified.modelUsed,
          },
          notes: `Auto-harvested from ${cand.source}.`,
        };

        if (redditMeta) {
          redditAlerts.push({
            company: doc.company,
            category: doc.category,
            subreddit: redditMeta.subreddit,
            redditAuthor: redditMeta.redditAuthor,
            sourceUrl: doc.sourceUrl,
            dmUrl: buildRedditDmUrl(
              redditMeta.redditAuthor,
              doc.personalizedEmail.subject,
              doc.dmPitch
            ),
            budget: doc.budget,
            painSignal: doc.painSignal,
            dmPitch: doc.dmPitch,
            score: doc.score,
            postedAt: redditMeta.postedAt,
          });
        }

        return doc;
      })
    );

    const valid = qualifiedList.filter(
      (x): x is NonNullable<typeof x> => x !== null
    );
    if (valid.length > 0) {
      await Lead.insertMany(valid, { ordered: false }).catch(() => {});
      added += valid.length;
    }
  }

  if (redditAlerts.length > 0) {
    await sendRedditLeadAlerts(redditAlerts);
  }

  return { added };
}

export async function runDailyOutreachHarvest(
  target: OutreachChannel | "all" = "all"
) {
  await dbConnect();
  const now = new Date();
  let partnersResult = { added: 0, pitchesPrepared: 0 };
  let leadsResult = { added: 0 };

  if (target === "all" || target === "partners") {
    const pConf = await ensureOutreachConfig("partners");
    partnersResult = await harvestNewShopifyPartners(12);
    await OutreachConfig.updateOne(
      { _id: pConf._id },
      { $set: { lastHarvestAt: now } }
    );
    await OutreachLog.create({
      channel: "partners",
      action: "harvest",
      targetName: "Daily Partner Harvest",
      status: "info",
      details: `Added ${partnersResult.added} new Shopify Partners, prepared ${partnersResult.pitchesPrepared} white-label pitches.`,
    });
  }

  if (target === "all" || target === "leads") {
    const lConf = await ensureOutreachConfig("leads");
    leadsResult = await harvestNewLeads();
    await OutreachConfig.updateOne(
      { _id: lConf._id },
      { $set: { lastHarvestAt: now } }
    );
    await OutreachLog.create({
      channel: "leads",
      action: "harvest",
      targetName: "Daily Lead Radar Harvest",
      status: "info",
      details: `AI-verified and queued ${leadsResult.added} new client leads.`,
    });
  }

  await sendOutreachDigestWebhook({
    title: "🌾 Daily Outreach Harvest Complete",
    description: "Fresh agencies & leads fetched and prepared for your drip queues.",
    fields: [
      {
        name: "Shopify Partners",
        value: `+${partnersResult.added} new · ${partnersResult.pitchesPrepared} pitches ready`,
        inline: true,
      },
      {
        name: "Lead Radar",
        value: `+${leadsResult.added} new AI-verified leads`,
        inline: true,
      },
    ],
  });

  return { partners: partnersResult, leads: leadsResult };
}

export async function runOutreachDripTick(
  channel: OutreachChannel,
  options?: { force?: boolean }
) {
  await dbConnect();
  const force = Boolean(options?.force);
  const config = await ensureOutreachConfig(channel);
  const now = new Date();

  if (!force) {
    if (!config.enabled) {
      return { channel, skipped: true, reason: "Autopilot paused" };
    }
    if (config.weekdaysOnly) {
      const day = now.getUTCDay();
      if (day === 0 || day === 6) {
        return { channel, skipped: true, reason: "Weekdays-only schedule" };
      }
    }
    const hourUtc = now.getUTCHours();
    if (
      config.sendWindowStartUtc < config.sendWindowEndUtc &&
      (hourUtc < config.sendWindowStartUtc || hourUtc >= config.sendWindowEndUtc)
    ) {
      return { channel, skipped: true, reason: "Outside UTC send window" };
    }
    if (config.sentTodayCount >= config.dailyLimit) {
      return { channel, skipped: true, reason: "Daily cap reached" };
    }
    if (config.nextSendAfter && now < new Date(config.nextSendAfter)) {
      const waitSec = Math.ceil(
        (new Date(config.nextSendAfter).getTime() - now.getTime()) / 1000
      );
      return {
        channel,
        skipped: true,
        reason: `Cooldown active (${waitSec}s remaining)`,
      };
    }
  }

  // Acquire atomic 90s lock so concurrent cron invocations never double-send
  const locked = await OutreachConfig.findOneAndUpdate(
    {
      _id: config._id,
      $or: [
        { isLockedUntil: null },
        { isLockedUntil: { $lt: now } },
      ],
    },
    { $set: { isLockedUntil: new Date(now.getTime() + 90_000) } },
    { new: true }
  );

  if (!locked) {
    return { channel, skipped: true, reason: "Lock held by active send" };
  }

  try {
    const minSec = Math.max(30, Number(locked.minDelaySeconds || 60));
    const maxSec = Math.max(minSec, Number(locked.maxDelaySeconds || 180));
    const randomDelaySec =
      minSec + Math.floor(Math.random() * (maxSec - minSec + 1));
    const nextSendAfter = new Date(Date.now() + randomDelaySec * 1000);

    if (channel === "partners") {
      const candidates = await Partner.find({
        status: "New",
        email: { $exists: true, $ne: "" },
        "personalizedPitch.sentAt": { $exists: false },
      })
        .sort({ createdAt: -1 })
        .limit(50);

      const valid = candidates.filter((p) => {
        if (!isValidSendableEmail(p.email)) return false;
        if (
          locked.skipGenericPartnerInboxes &&
          GENERIC_AGENCY_INBOX.test(p.email || "")
        ) {
          return false;
        }
        return true;
      });

      // Prioritize named/personal founder emails ahead of hello@/info@/contact@
      valid.sort((a, b) => {
        const aGen = GENERIC_AGENCY_INBOX.test(a.email || "") ? 1 : 0;
        const bGen = GENERIC_AGENCY_INBOX.test(b.email || "") ? 1 : 0;
        return aGen - bGen;
      });

      const target = valid[0];
      if (!target) {
        await OutreachConfig.updateOne(
          { _id: locked._id },
          { $set: { isLockedUntil: null } }
        );
        return { channel, skipped: true, reason: "No queued partners with email" };
      }

      if (!target.personalizedPitch?.body || !target.personalizedPitch?.subject) {
        await generateAndSavePartnerPitch(String(target._id), {
          angle: "white-label",
          model: "gpt-4o",
        });
      }

      const freshPartner = await Partner.findById(target._id);
      if (!freshPartner?.email || !freshPartner.personalizedPitch?.body) {
        await OutreachConfig.updateOne(
          { _id: locked._id },
          { $set: { isLockedUntil: null } }
        );
        return { channel, skipped: true, reason: "Partner pitch unavailable" };
      }

      try {
        const sendRes = await sendZohoEmail({
          to: freshPartner.email,
          subject: freshPartner.personalizedPitch.subject,
          text: freshPartner.personalizedPitch.body,
        });

        freshPartner.status = "Pitched";
        freshPartner.personalizedPitch.sentAt = new Date();
        freshPartner.personalizedPitch.sentVia = "zoho-autopilot";
        await freshPartner.save();

        await OutreachConfig.updateOne(
          { _id: locked._id },
          {
            $set: {
              isLockedUntil: null,
              lastSentAt: new Date(),
              nextSendAfter,
            },
            $inc: { sentTodayCount: 1 },
          }
        );

        await OutreachLog.create({
          channel: "partners",
          action: "send",
          targetId: String(freshPartner._id),
          targetName: freshPartner.name,
          toEmail: freshPartner.email,
          subject: freshPartner.personalizedPitch.subject,
          status: "sent",
          messageId: sendRes.messageId || "",
          details: `Next send cooldown: ${randomDelaySec}s`,
        });

        return {
          channel,
          sent: true,
          target: freshPartner.name,
          to: freshPartner.email,
          nextDelaySeconds: randomDelaySec,
        };
      } catch (sendErr: any) {
        await OutreachLog.create({
          channel: "partners",
          action: "send",
          targetId: String(freshPartner._id),
          targetName: freshPartner.name,
          toEmail: freshPartner.email,
          subject: freshPartner.personalizedPitch.subject,
          status: "failed",
          details: sendErr?.message || "SMTP send error",
        });
        await OutreachConfig.updateOne(
          { _id: locked._id },
          { $set: { isLockedUntil: null, nextSendAfter } }
        );
        return {
          channel,
          sent: false,
          error: sendErr?.message || "SMTP error",
        };
      }
    } else {
      const candidates = await Lead.find({
        status: "New",
        email: { $exists: true, $ne: "" },
        sentAt: { $exists: false },
        autoSendError: { $in: ["", null] },
      })
        .sort({ score: -1, createdAt: -1 })
        .limit(40);

      const target = candidates.find((l) => isValidSendableEmail(l.email));
      if (!target) {
        await OutreachConfig.updateOne(
          { _id: locked._id },
          { $set: { isLockedUntil: null } }
        );
        return { channel, skipped: true, reason: "No queued leads with valid email" };
      }

      const subject =
        target.personalizedEmail?.subject ||
        `${target.category} help for ${target.company}`;
      const body =
        target.personalizedEmail?.body ||
        target.dmPitch ||
        `Hi ${target.decisionMaker},\n\nSaw your requirement for ${target.company}. I build production ${target.category} systems at RelayWorks with clean repo handover.\n\nHazrat Ummar\nhttps://relayworks.dev | Telegram: @hazratummar`;

      try {
        const sendRes = await sendZohoEmail({
          to: target.email!,
          subject,
          text: body,
        });

        target.status = "Contacted";
        target.sentAt = new Date();
        target.sentVia = "zoho-autopilot";
        await target.save();

        await OutreachConfig.updateOne(
          { _id: locked._id },
          {
            $set: {
              isLockedUntil: null,
              lastSentAt: new Date(),
              nextSendAfter,
            },
            $inc: { sentTodayCount: 1 },
          }
        );

        await OutreachLog.create({
          channel: "leads",
          action: "send",
          targetId: String(target._id),
          targetName: target.company,
          toEmail: target.email!,
          subject,
          status: "sent",
          messageId: sendRes.messageId || "",
          details: `Next send cooldown: ${randomDelaySec}s`,
        });

        return {
          channel,
          sent: true,
          target: target.company,
          to: target.email,
          nextDelaySeconds: randomDelaySec,
        };
      } catch (sendErr: any) {
        target.autoSendError = sendErr?.message || "SMTP send error";
        await target.save();
        await OutreachLog.create({
          channel: "leads",
          action: "send",
          targetId: String(target._id),
          targetName: target.company,
          toEmail: target.email!,
          subject,
          status: "failed",
          details: sendErr?.message || "SMTP send error",
        });
        await OutreachConfig.updateOne(
          { _id: locked._id },
          { $set: { isLockedUntil: null, nextSendAfter } }
        );
        return {
          channel,
          sent: false,
          error: sendErr?.message || "SMTP error",
        };
      }
    }
  } catch (err: any) {
    await OutreachConfig.updateOne(
      { _id: locked._id },
      { $set: { isLockedUntil: null } }
    );
    throw err;
  }
}
