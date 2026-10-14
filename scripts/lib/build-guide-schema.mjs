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
const ORIGIN = "https://javavolcano-touroperator.com";
export const DOCTOR_ID = `${ORIGIN}/#dr-ahmad-irwandanu`;
export const GUIDE_MENTIONS = [`${ORIGIN}/#term-se35`, `${ORIGIN}/#term-se1658`];
const REGISTRY_HOSTS = /(^|\.)satusehat\.kemkes\.go\.id$|(^|\.)kki\.go\.id$|(^|\.)mountijen\.com$/;
const OWN_HOST = /(^|\.)javavolcano-touroperator\.com$/;

function bodyTexts(source) {
  const out = [];
  (function walk(x) {
    if (typeof x === "string") out.push(x);
    else if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === "object") Object.values(x).forEach(walk);
  })(source?.content?.payload ?? []);
  return out.join("\n");
}

const clean = (url) => url.replace(/\\n.*$/s, "").replace(/[)\].,;]+$/, "");

/** [text](url) links and bare URLs, with the first link text seen for each URL. */
function linksIn(text) {
  const found = new Map();
  for (const m of text.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g)) {
    const url = clean(m[2]);
    if (!found.has(url)) found.set(url, m[1].trim());
  }
  for (const m of text.matchAll(/https?:\/\/[^\s)"'<>\]|]+/g)) {
    const url = clean(m[0]);
    if (!found.has(url)) found.set(url, null);
  }
  return found;
}

/** A publisher is an organisation, and every organisation node in the graph carries a stable @id (validate-schema.mjs). */
function publisherNode(name) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return { "@type": "Organization", "@id": `${ORIGIN}/#publisher-${slug}`, name };
}

function publisherOf(host) {
  return host.replace(/^www\./, "").replace(/^(news|surabaya|banyuwangi)\./, "");
}

export function buildGuideEvidence(source, ledger) {
  const links = linksIn(bodyTexts(source));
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
      const image = entry ? ledger.imageObject(entry.slug) : null;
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

export function buildGuideWebPageExtras(source, ledger) {
  const { citation, associatedMedia } = buildGuideEvidence(source, ledger);
  return {
    about: [{ "@id": DOCTOR_ID }],
    mentions: GUIDE_MENTIONS.map((id) => ({ "@id": id })),
    ...(source?.meta?.lastReviewed ? { lastReviewed: source.meta.lastReviewed } : {}),
    ...(citation.length ? { citation } : {}),
    ...(associatedMedia.length ? { associatedMedia } : {}),
  };
}
