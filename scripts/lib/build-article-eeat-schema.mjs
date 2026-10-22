/**
 * build-article-eeat-schema.mjs
 *
 * Reusable E-E-A-T graph weaver for `blog/*.source.json` (and any later article-shaped source).
 * Reads `meta.eeat` plus what the page text links to and returns the properties that make the author, the
 * medical reviewer and the evidence behind the article machine-readable on the page's `#webpage` node:
 * author, reviewedBy, lastReviewed, about, mentions, citation, associatedMedia.
 *
 * Cross-repo contract (`jvto-ekosistem` <-> `jvto-web`):
 *   1. On non-homepage routes jvto-web's `PageJsonLdCombined.tsx` strips `hasCredential` from `#organization`
 *      (`toOrganizationReference()`) and resolves bare `@id` references only through `resolveGlobalEntityNodes()`
 *      (`src/lib/schemas/globalEntityNodes.ts`).
 *   2. So a bare `@id` emitted here must be one both repos define: the founder, the doctor and the two BBKSDA
 *      circulars (CROSS_REPO_SAFE_IDS). Anything else would dangle on the live page although it validates here.
 *   3. Press publishers in `citation[]` are self-contained Organization nodes (with `name`), never bare
 *      `/entity/#org-*` pointers.
 *   4. A string of 60+ characters that `orgNode` already carries is not repeated, so
 *      `scripts/test/schema-size-budget.test.mjs` keeps passing.
 *
 * The link scanner and the publisher node are shared with the guide builder (schema-evidence-helpers.mjs).
 */
import { DOCTOR_ID, FOUNDER_ID, ORIGIN, OWN_HOST, linksIn, payloadText, publisherNode, publisherOf } from "./schema-evidence-helpers.mjs";

export { DOCTOR_ID, FOUNDER_ID };
export const TERM_SE35_ID = `${ORIGIN}/#term-se35`;
export const TERM_SE1658_ID = `${ORIGIN}/#term-se1658`;

// Domains whose pages are written by the founder by default. A travel-guide page has no tags, so its reviewer
// only ever comes from an explicit meta.eeat.reviewedBy.
const ARTICLE_DOMAINS = new Set(["blog", "travel-guide"]);

const CROSS_REPO_SAFE_IDS =new Set([FOUNDER_ID, DOCTOR_ID, TERM_SE35_ID, TERM_SE1658_ID]);

// Registry pages are evidence for the credential nodes, not press citations.
const REGISTRY_HOSTS =
  /(^|\.)satusehat\.kemkes\.go\.id$|(^|\.)kki\.go\.id$|(^|\.)mountijen\.com$|(^|\.)oss\.go\.id$|(^|\.)ahu\.go\.id$|(^|\.)kehutanan\.go\.id$/;

const FOUNDER_ALIASES = new Set(["agung-sambuko", "agung sambuko", "bripka agung sambuko", "mr. sam"]);
const DOCTOR_ALIASES = new Set([
  "dr-ahmad-irwandanu",
  "dr. ahmad irwandanu",
  "ahmad irwandanu",
  "dr. irwandanu",
  "dr. danu",
  "dr. wiradhanu",
  "wiradhanu",
]);

/** Resolves a human alias ("Dr. Wiradhanu", "Mr. Sam") or an @id to the exact @id both repos define, else null. */
export function resolveExpertEntityId(nameOrId) {
  if (!nameOrId) return null;
  const q = String(nameOrId).trim().toLowerCase();
  if (FOUNDER_ALIASES.has(q) || q === FOUNDER_ID.toLowerCase()) return FOUNDER_ID;
  if (DOCTOR_ALIASES.has(q) || q === DOCTOR_ID.toLowerCase()) return DOCTOR_ID;
  return null;
}

function collectStrings(node, into) {
  if (typeof node === "string") into.push(node);
  else if (Array.isArray(node)) node.forEach((x) => collectStrings(x, into));
  else if (node && typeof node === "object") Object.values(node).forEach((x) => collectStrings(x, into));
}

export function buildArticleEeatExtras(source, { ledger, orgNode } = {}) {
  const text = [payloadText(source), source?.meta?.answerFirst ?? ""].join("\n");
  const eeat = source?.meta?.eeat ?? {};
  const tags = Array.isArray(source?.meta?.tags) ? source.meta.tags : [];

  const orgStrings = [];
  collectStrings(orgNode ?? {}, orgStrings);
  const orgLong = new Set(orgStrings.filter((s) => s.length >= 60 && !/^https?:/.test(s)));
  const fresh = (s) => Boolean(s) && s.length < 60 && !orgLong.has(s);

  // Author and medical reviewer. A blog post defaults to the founder; the doctor is only added when the
  // source declares him or the topic is medical, because a reviewer who did not review is worse than none.
  const medical = tags.includes("medical") || tags.includes("health-screening");
  const authorId = resolveExpertEntityId(eeat.author) ?? (ARTICLE_DOMAINS.has(source?.domain) ? FOUNDER_ID : null);
  const reviewerId = resolveExpertEntityId(eeat.reviewedBy) ?? (medical ? DOCTOR_ID : null);

  const about = new Set((eeat.about ?? []).filter((id) => CROSS_REPO_SAFE_IDS.has(id)));
  const mentions = new Set((eeat.mentions ?? []).filter((id) => CROSS_REPO_SAFE_IDS.has(id)));
  if (reviewerId === DOCTOR_ID) about.add(DOCTOR_ID);
  if (/\b(Agung Sambuko|Mr\. Sam|Sprin\/4954\/XI\/2020)\b/i.test(text) && !about.has(FOUNDER_ID)) mentions.add(FOUNDER_ID);
  if (/\bSE\.35\b/.test(text)) mentions.add(TERM_SE35_ID);
  if (/\bSE\.1658\b/.test(text)) mentions.add(TERM_SE1658_ID);

  // Citations: dated press reports declared in meta.citations, plus outbound press links in the text.
  const orgSubjectUrls = new Set((orgNode?.subjectOf ?? []).map((s) => s?.url).filter(Boolean));
  const citationByUrl = new Map();
  for (const block of source?.meta?.citations ?? []) {
    for (const s of block?.sources ?? []) {
      if (!s?.url || orgSubjectUrls.has(s.url)) continue;
      const headline = s.cause ? `${s.outlet} (${s.date}): ${s.who}` : s.outlet;
      const safe = fresh(headline) ? headline : s.outlet;
      citationByUrl.set(s.url, {
        "@type": "NewsArticle",
        ...(safe ? { headline: safe } : {}),
        ...(s.date ? { datePublished: s.date } : {}),
        url: s.url,
        ...(s.outlet ? { publisher: publisherNode(s.outlet) } : {}),
      });
    }
  }

  const links = linksIn(text);
  for (const [url, label] of links) {
    if (citationByUrl.has(url) || orgSubjectUrls.has(url)) continue;
    let host;
    try {
      host = new URL(url).hostname;
    } catch {
      continue;
    }
    if (OWN_HOST.test(host) || REGISTRY_HOSTS.test(host)) continue;
    const safeLabel = fresh(label) ? label : null;
    citationByUrl.set(url, {
      "@type": safeLabel ? "NewsArticle" : "CreativeWork",
      ...(safeLabel ? { headline: safeLabel } : {}),
      url,
      publisher: publisherNode(safeLabel ? safeLabel.split(",")[0].trim() : publisherOf(host)),
    });
  }

  // Associated media: the evidence assets the source declares, plus own-host images it links.
  const mediaById = new Map();
  const addImage = (image) => {
    if (image && (!image.caption || !orgLong.has(image.caption))) mediaById.set(image["@id"], image);
  };
  if (ledger) {
    for (const slug of eeat.evidenceAssetSlugs ?? []) addImage(ledger.imageObject(slug));
    for (const [url] of links) {
      let host;
      try {
        host = new URL(url).hostname;
      } catch {
        continue;
      }
      if (!OWN_HOST.test(host)) continue;
      const file = url.split("/").pop().toLowerCase();
      const entry = [...ledger.bySlug.values()].find((e) => e.imageUrl && e.imageUrl.split("/").pop().toLowerCase() === file);
      if (entry) addImage(ledger.imageObject(entry.slug));
    }
  }

  const citation = [...citationByUrl.values()];
  const associatedMedia = [...mediaById.values()];
  // A blog post is one node: the page and the post it carries. Its publication facts come from the source (the
  // owner's dates), its headline and keywords from the page content, so jvto-web adds no second BlogPosting.
  const facts = source?.content?.payload?.pageContent?.schemaFacts ?? {};
  const banner = source?.meta?.bannerImage;
  const post = source?.domain === "blog" && source.slug !== "index"
    ? {
        headline: facts.headline ?? source.meta.title,
        ...(source.meta.datePublished ? { datePublished: source.meta.datePublished } : {}),
        ...(source.meta.lastReviewed ? { dateModified: source.meta.lastReviewed } : {}),
        ...(facts.keywords || tags.length ? { keywords: facts.keywords ?? tags.join(", ") } : {}),
        ...(banner ? { image: banner.startsWith("http") ? banner : `${ORIGIN}${banner}` } : {}),
      }
    : {};
  return {
    ...post,
    ...(authorId ? { author: { "@id": authorId } } : {}),
    ...(reviewerId ? { reviewedBy: { "@id": reviewerId } } : {}),
    ...(source?.meta?.lastReviewed ? { lastReviewed: source.meta.lastReviewed } : {}),
    ...(about.size ? { about: [...about].map((id) => ({ "@id": id })) } : {}),
    ...(mentions.size ? { mentions: [...mentions].map((id) => ({ "@id": id })) } : {}),
    ...(citation.length ? { citation } : {}),
    ...(associatedMedia.length ? { associatedMedia } : {}),
  };
}
