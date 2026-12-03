/**
 * Structured evidence for the Ijen health-screening guide, taken from what the page already says and links to.
 *
 * The guide cites nine press articles, the doctor's registry page, the photos of the screening and the BBKSDA ticket
 * terms, but its graph was only Organization, WebPage and FAQ: all of that evidence was text and anchors. Everything
 * here is read from the page source and the evidence ledger, nothing is typed:
 *   - citation: every outbound article link in the source, with the link text as the headline and the host as publisher;
 *   - associatedMedia: every image the source links under /screening/, resolved through the ledger (caption, hash, date);
 *   - about / mentions: the doctor and the two BBKSDA circulars the text discusses, by the @ids the site already uses.
 */
import { DOCTOR_ID, FOUNDER_ID, ORIGIN, OWN_HOST, linksIn, payloadText, publisherNode, publisherOf } from "./schema-evidence-helpers.mjs";
import { galleryImageNodes } from "./build-destination-schema.mjs";

export { DOCTOR_ID };
export const GUIDE_MENTIONS = [`${ORIGIN}/#term-se35`, `${ORIGIN}/#term-se1658`];
const REGISTRY_HOSTS = /(^|\.)satusehat\.kemkes\.go\.id$|(^|\.)kki\.go\.id$|(^|\.)mountijen\.com$/;

export function buildGuideEvidence(source, ledger, { imageRights = null } = {}) {
  // Photos moved from a markdown table into a section's structured gallery (2026-11-27) are evidence links too.
  const galleryItems = (source?.content?.payload?.sections ?? [])
    .flatMap((section) => section?.gallery?.items ?? [])
    .filter((item) => typeof item?.src === "string");
  // A gallery photo the ledger does not know (a crew trip photo) is stated with the same ImageObject the destination
  // and tour pages use for it, so the page's DOM and its graph list the same photos under the same @id.
  const tripNodes = new Map(galleryImageNodes(galleryItems, null, imageRights).map((n) => [n.contentUrl, n]));
  const galleryLinks = galleryItems.map((item) => [new URL(item.src, ORIGIN).href, item.caption ?? ""]);
  const links = [...linksIn(payloadText(source)), ...galleryLinks];
  const citation = [];
  const media = new Map();
  for (const [url, label] of links) {
    let host;
    try {
      host = new URL(url).hostname;
    } catch {
      continue;
    }
    if (OWN_HOST.test(host)) {
      const file = url.split("/").pop().toLowerCase();
      const entry = [...ledger.bySlug.values()].find((e) => e.imageUrl && e.imageUrl.split("/").pop().toLowerCase() === file);
      const image = entry ? ledger.imageObject(entry.slug) : tripNodes.get(url) ?? null;
      if (image) media.set(image["@id"], image);
      continue;
    }
    if (REGISTRY_HOSTS.test(host)) continue;
    citation.push({
      "@type": label ? "NewsArticle" : "CreativeWork",
      ...(label ? { headline: label } : {}),
      url,
      publisher: publisherNode(label ? label.split(",")[0].trim() : publisherOf(host)),
    });
  }
  return { citation, associatedMedia: [...media.values()] };
}

export function buildGuideWebPageExtras(source, ledger, { reviewerId = null, imageRights = null } = {}) {
  const { citation, associatedMedia } = buildGuideEvidence(source, ledger, { imageRights });
  return {
    // The founder wrote the guide. The reviewer comes only from people.json contentReviews (content-reviews.mjs).
    author: { "@id": FOUNDER_ID },
    ...(reviewerId ? { reviewedBy: { "@id": reviewerId } } : {}),
    about: [{ "@id": DOCTOR_ID }],
    mentions: GUIDE_MENTIONS.map((id) => ({ "@id": id })),
    ...(source?.meta?.lastReviewed ? { lastReviewed: source.meta.lastReviewed } : {}),
    ...(citation.length ? { citation } : {}),
    ...(associatedMedia.length ? { associatedMedia } : {}),
  };
}
