import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const ORIGIN = "https://javavolcano-touroperator.com";
const PRODUCTS_DIR = "2-product-and-commercial-core/tour-products";
const DESTINATIONS_DIR = "1-knowledge-and-evidence-core/destination-knowledge";
const ORGANIZATION_PATH = "1-knowledge-and-evidence-core/organization-identity/organization.json";

export const TOUR_LIST_ID = `${ORIGIN}/#tour-list`;

async function readJson(root, relativePath) {
  return JSON.parse(await readFile(path.join(root, relativePath), "utf8"));
}

async function listFiles(root, dir, suffix) {
  const entries = await readdir(path.join(root, dir));
  return entries.filter((name) => name.endsWith(suffix)).sort();
}

/**
 * The tour catalogue as the homepage sells it: one ItemList of every published package. Each item carries the
 * same @id, name and from-price as that package's own page (they are read from the same product contract), so an
 * AI engine that meets the package here and on its page sees one entity, not two. Items are nested objects, not
 * bare {"@id"} references: the package nodes live on other pages and this graph must stand on its own.
 */
export async function buildTourCatalogNode(root) {
  const files = await listFiles(root, PRODUCTS_DIR, ".product-contract.json");
  const items = [];
  for (const file of files) {
    const contract = await readJson(root, `${PRODUCTS_DIR}/${file}`);
    const aggregate = contract.offers?.aggregateOffer;
    if (!contract.name || !contract.slug || aggregate?.lowPrice === undefined) continue;
    items.push({
      "@id": `${ORIGIN}/${contract.slug}#tour`,
      // Same type pair as the package's own page node (TouristTrip has no duration property; the Product it is does).
      "@type": ["TouristTrip", "Product"],
      name: contract.name,
      url: `${ORIGIN}/${contract.slug}`,
      additionalProperty: [{ "@type": "PropertyValue", name: "Duration", value: `P${contract.itineraryDays?.length ?? contract.duration?.days}D` }],
      ...(contract.originCity ? { tripOrigin: { "@type": "Place", name: contract.originCity } } : {}),
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: contract.offers.currency ?? "IDR",
        lowPrice: aggregate.lowPrice,
        ...(aggregate.highPrice !== undefined ? { highPrice: aggregate.highPrice } : {}),
      },
    });
  }
  return {
    "@id": TOUR_LIST_ID,
    // OfferCatalog is the ItemList that Organization.hasOfferCatalog accepts (validator.schema.org rejects a bare ItemList).
    "@type": ["ItemList", "OfferCatalog"],
    name: "JVTO private tour packages",
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, item })),
  };
}

/** Organization properties for the homepage, taken from data the repo already holds. */
const CREDENTIALS_PATH = "1-knowledge-and-evidence-core/credentials-and-public-evidence/credentials.json";
const CONTACT_PATH = "1-knowledge-and-evidence-core/contact/index.source.json";

/**
 * How to reach JVTO, from records that already exist: phone and email from organization.json, the hours from the
 * contact page's structured schemaFacts (a test pins them to the times the page prints), the language from the
 * languages every package is offered in. No day of week: the page states none, so none is invented.
 */
export async function buildContactPoint(root, organization = null) {
  organization ??= await readJson(root, ORGANIZATION_PATH);
  const hours = (await readJson(root, CONTACT_PATH)).content?.payload?.schemaFacts?.openingHours;
  const languages = new Set();
  for (const file of await listFiles(root, PRODUCTS_DIR, ".product-contract.json")) {
    const contract = await readJson(root, `${PRODUCTS_DIR}/${file}`);
    for (const language of contract.channelMetadata?.languageOffered ?? []) languages.add(language);
  }
  if (!organization.telephone && !organization.email) return null;
  return {
    "@type": "ContactPoint",
    contactType: "customer service",
    ...(organization.telephone ? { telephone: organization.telephone } : {}),
    ...(organization.email ? { email: organization.email } : {}),
    ...(hours ? { hoursAvailable: { "@type": "OpeningHoursSpecification", opens: hours.opens, closes: hours.closes } } : {}),
    ...(languages.size ? { availableLanguage: [...languages].sort() } : {}),
  };
}

export async function buildHomeOrganizationExtras(root) {
  const organization = await readJson(root, ORGANIZATION_PATH);
  const credentialsByKey = new Map(((await readJson(root, CREDENTIALS_PATH)).credentials ?? []).map((record) => [record.key, record]));
  // An identifier may name its credential record instead of repeating the number.
  const identifiers = (organization.identifiers ?? []).map((entry) => (entry.credentialKey ? { ...entry, value: credentialsByKey.get(entry.credentialKey)?.value } : entry)).filter((entry) => entry.value);
  const taxId = credentialsByKey.get("npwp")?.value;
  const destinationFiles = await listFiles(root, DESTINATIONS_DIR, ".content.json");
  const destinationNames = [];
  for (const file of destinationFiles) {
    const destination = await readJson(root, `${DESTINATIONS_DIR}/${file}`);
    if (destination.name) destinationNames.push(destination.name);
  }
  const contactPoint = await buildContactPoint(root, organization);
  return {
    hasOfferCatalog: { "@id": TOUR_LIST_ID },
    ...(contactPoint ? { contactPoint } : {}),
    ...(taxId ? { taxID: taxId } : {}),
    ...(identifiers.length
      ? {
          identifier: identifiers.map((entry) => ({
            "@type": "PropertyValue",
            propertyID: entry.type,
            value: entry.value,
          })),
        }
      : {}),
    ...(destinationNames.length ? { knowsAbout: destinationNames } : {}),
  };
}

/**
 * WebPage properties for the homepage: its language, the structured parts of it that exist as graph nodes, the date
 * the owner last reviewed it, and the photo it shows beside the doctor section (caption, hash and verified date come
 * from the evidence ledger, so the picture is stated in the graph exactly as the inventory records it).
 */
export function buildHomeWebPageExtras(pageUrl, { source, ledger } = {}) {
  const ijen = source?.content?.payload?.sections?.find((s) => s.id === "ijen-medical");
  const photos = (ijen?.photoSlugs ?? []).map((slug) => ledger?.imageObject(slug)).filter(Boolean);
  return {
    inLanguage: "en",
    ...(source?.meta?.lastReviewed ? { lastReviewed: source.meta.lastReviewed } : {}),
    ...(photos.length ? { associatedMedia: photos } : {}),
    // hasPart takes CreativeWork (the FAQ page is one); the tour list, an ItemList, is the page's main entity.
    mainEntity: { "@id": TOUR_LIST_ID },
    hasPart: [{ "@id": `${pageUrl}#faq` }],
  };
}

/**
 * The proof library as the Organization's own evidence: every file of the verify-jvto inventory, stated once with its
 * SHA-256 (documents as DigitalDocument, photographs and scans as ImageObject). Derivative previews of a document
 * (`-webp`, `-preview`) are left out because their original is stated. An asset a node in `existing` already states
 * by hash is not repeated.
 */
export function buildProofLibrary(ledger, existing = []) {
  const stated = new Set(JSON.stringify(existing).match(/[0-9a-f]{64}/g) ?? []);
  const nodes = [];
  for (const [slug, entry] of ledger.bySlug) {
    if (/-(webp|preview|preview-webp)$/.test(slug)) continue;
    if (stated.has(entry.sha256) || (entry.documentSha256 && stated.has(entry.documentSha256))) continue;
    const node = entry.documentUrl ? ledger.digitalDocument(slug) : ledger.imageObject(slug);
    if (node) nodes.push(node);
  }
  return nodes;
}
