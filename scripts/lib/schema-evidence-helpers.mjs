/**
 * Shared helpers for the page builders that turn what a source page says and links to into schema evidence
 * (citation, associatedMedia). build-guide-schema.mjs and build-article-eeat-schema.mjs both read page text the
 * same way, so the link scanner and the publisher node live here once instead of drifting apart in two copies.
 */
export const ORIGIN = "https://javavolcano-touroperator.com";
// Person @ids both repos define (jvto-web globalEntityNodes.ts). Shared here so the guide and article builders need not import each other.
export const FOUNDER_ID = `${ORIGIN}/#agung-sambuko`;
export const DOCTOR_ID = `${ORIGIN}/#dr-ahmad-irwandanu`;
export const OWN_HOST = /(^|\.)javavolcano-touroperator\.com$/;

const clean = (url) => url.replace(/\\n.*$/s, "").replace(/[)\].,;]+$/, "");

/** [text](url) links and bare URLs, with the first link text seen for each URL. */
export function linksIn(text) {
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
export function publisherNode(name) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return { "@type": "Organization", "@id": `${ORIGIN}/#publisher-${slug}`, name };
}

export function publisherOf(host) {
  return host.replace(/^www\./, "").replace(/^(news|surabaya|banyuwangi|jatim)\./, "");
}

/** Every string anywhere inside the page's body payload, joined for link scanning. */
export function payloadText(source) {
  const out = [];
  (function walk(x) {
    if (typeof x === "string") out.push(x);
    else if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === "object") Object.values(x).forEach(walk);
  })(source?.content?.payload ?? []);
  return out.join("\n");
}
