/**
 * The evidence ledger: every photo, scan and document the repo already holds, resolved once into the shape a page
 * and a JSON-LD graph need. Pages and builders read from here, so a caption, a hash or a URL is never typed twice.
 *
 * Sources: the asset inventory (slug -> preview -> caption -> sha256 of the preview image, verified date) and
 * credentials.json (sha256 of the PDF each credential is anchored to). Measured 2026-10-14: the inventory's hash
 * belongs to the preview image in every entry whose preview and file_url differ (5 of 5 re-hashed from the live files),
 * and the PDF hash lives in credentials.json. The ledger therefore keeps two sides of one piece of evidence: the
 * image (with the image hash) and the document (with the document hash), and never pairs one's URL with the other's hash.
 *
 * Nothing here judges evidence. A slug the inventory does not list resolves to null and the caller states nothing;
 * known renamed slugs resolve through ALIASES; relative URLs become absolute on the canonical origin; legacy-host
 * URLs are kept as they are (they are live files) and only counted.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { requireSha256 } from "./sha256.mjs";
import { withImageRights } from "./image-rights.mjs";

export const ORIGIN = "https://javavolcano-touroperator.com";
const INVENTORY = "1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json";
const CREDENTIALS = "1-knowledge-and-evidence-core/credentials-and-public-evidence/credentials.json";

/** Slugs other files cite that the inventory spells differently (measured: two cited '-preview-png', listed '-preview-webp'). */
export const ALIASES = {
  "nib-1102230032918-preview-png": "nib-1102230032918-preview-webp",
  "tdup-1102230032918-preview-png": "tdup-1102230032918-preview-webp",
};

const MIME = {
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  pdf: "application/pdf",
};

const extensionOf = (url) => (String(url ?? "").split("?")[0].match(/\.([a-z0-9]+)$/i)?.[1] ?? "").toLowerCase();

export function absoluteUrl(url) {
  if (typeof url !== "string" || !url) return undefined;
  return url.startsWith("/") ? `${ORIGIN}${url}` : url;
}

export function mimeOf(url) {
  return MIME[extensionOf(url)];
}

export async function loadEvidenceLedger(root) {
  const inventory = JSON.parse(await readFile(path.join(root, INVENTORY), "utf8"));
  const credentials = JSON.parse(await readFile(path.join(root, CREDENTIALS), "utf8")).credentials ?? [];
  const documentHash = new Map(credentials.filter((c) => c.documentUrl && c.sha256).map((c) => [c.documentUrl, String(c.sha256).toLowerCase()]));

  const bySlug = new Map();
  for (const asset of inventory.assets_inventory ?? []) {
    const imageUrl = absoluteUrl(asset.preview);
    const fileUrl = absoluteUrl(asset.file_url);
    const previewIsImage = (mimeOf(imageUrl) ?? "").startsWith("image/");
    // A document sits behind the preview when file_url is a PDF and the preview is not.
    const documentUrl = fileUrl && extensionOf(fileUrl) === "pdf" && extensionOf(imageUrl) !== "pdf" ? fileUrl : extensionOf(imageUrl) === "pdf" ? imageUrl : undefined;
    bySlug.set(asset.slug, {
      slug: asset.slug,
      category: asset.category,
      caption: asset.caption,
      context: asset.geo_context,
      evidenceClass: asset.evidenceClass,
      verified: String(asset.last_verified_iso ?? "").slice(0, 10) || undefined,
      shown: asset.is_show !== false,
      sha256: requireSha256(asset.sha256, `inventory asset ${asset.slug}`),
      imageUrl: previewIsImage ? imageUrl : undefined,
      imageMime: previewIsImage ? mimeOf(imageUrl) : undefined,
      documentUrl,
      documentSha256: documentUrl ? documentHash.get(documentUrl) : undefined,
      // For a preview-only entry the inventory hash is the hash of the file the slug names.
      hashIsOfDocument: Boolean(documentUrl) && !previewIsImage,
    });
  }

  const get = (slug) => bySlug.get(ALIASES[slug] ?? slug) ?? null;

  /** An ImageObject for a slug, or null when the inventory has no image for it. Same @id wherever it is stated. */
  function imageObject(slug) {
    const e = get(slug);
    if (!e?.imageUrl) return null;
    const node = {
      "@type": "ImageObject",
      "@id": `${ORIGIN}/#image-${e.slug}`,
      contentUrl: e.imageUrl,
      url: e.imageUrl,
      ...(e.imageMime ? { encodingFormat: e.imageMime } : {}),
      ...(e.caption ? { caption: e.caption } : {}),
      ...(e.sha256 ? { identifier: { "@type": "PropertyValue", propertyID: "SHA-256", value: e.sha256 } } : {}),
      ...(e.verified ? { uploadDate: e.verified } : {}),
    };
    // GATE-IMG: JVTO's own photos and scans carry the five licence fields. Authority documents and press clippings
    // belong to their issuers (policies/image-license section 6): they are attributed, not licensed, so they carry
    // creditText + copyrightNotice naming the issuer and no creator/license/acquireLicensePage of JVTO's.
    if (e.evidenceClass === "official_authority" || e.evidenceClass === "reputable_media") {
      const doc = e.evidenceClass === "official_authority";
      node.creditText = doc ? "Authority document reproduced for verification" : "Press coverage, screenshot kept as evidence";
      node.copyrightNotice = doc ? "Document © issuing authority; reproduced for verification" : "Article © publisher; screenshot kept as evidence";
      return node;
    }
    return withImageRights(node, { year: e.verified?.slice(0, 4) });
  }

  /** A DigitalDocument for a slug that sits in front of a PDF, with the PDF's own hash. */
  function digitalDocument(slug) {
    const e = get(slug);
    if (!e?.documentUrl) return null;
    const sha = e.documentSha256 ?? (e.hashIsOfDocument ? e.sha256 : undefined);
    return {
      "@type": "DigitalDocument",
      "@id": `${ORIGIN}/#document-${e.slug}`,
      url: e.documentUrl,
      encodingFormat: "application/pdf",
      ...(e.caption ? { name: e.caption } : {}),
      ...(sha ? { identifier: { "@type": "PropertyValue", propertyID: "SHA-256", value: sha } } : {}),
      ...(e.verified ? { dateModified: e.verified } : {}),
    };
  }

  return { bySlug, get, imageObject, digitalDocument, size: bySlug.size };
}

const SSOT = "1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-ssot.json";
/** /verify-jvto/<segment> -> key of verify-jvto-ssot.json category_groups (the same grouping the web page uses to show files). */
const VERIFY_GROUP_BY_ROUTE = {
  "/verify-jvto/legal": "legal",
  "/verify-jvto/police-safety": "policeSafety",
  "/verify-jvto/press-recognition": "pressRecognition",
  "/verify-jvto/history-artifacts": "historyArtifacts",
};

/**
 * The files a /verify-jvto subpage shows, as graph nodes: every shown inventory file whose category belongs to the
 * page's group in verify-jvto-ssot.json. Derivative previews of a document (-webp, -preview) are skipped (their
 * original is stated), and a file whose SHA-256 is already in \`statedText\` is not repeated. Documents come back as
 * DigitalDocument, photographs and scans as ImageObject. null when the route is not a verify subpage.
 */
export async function buildVerifyPageEvidence(root, ledger, route, statedText = "") {
  const group = VERIFY_GROUP_BY_ROUTE[route];
  if (!group) return null;
  const groups = JSON.parse(await readFile(path.join(root, SSOT), "utf8")).category_groups ?? {};
  const categories = new Set(groups[group] ?? []);
  const stated = statedText.toLowerCase();
  const documents = [];
  const images = [];
  for (const [slug, entry] of ledger.bySlug) {
    if (!categories.has(entry.category) || !entry.shown) continue;
    if (/-(webp|preview|preview-webp)$/.test(slug)) continue;
    if (stated.includes(entry.sha256) || (entry.documentSha256 && stated.includes(entry.documentSha256))) continue;
    if (entry.documentUrl) documents.push(ledger.digitalDocument(slug));
    else if (entry.imageUrl) images.push(ledger.imageObject(slug));
  }
  return { documents: documents.filter(Boolean), images: images.filter(Boolean) };
}
