import { ORG_ID } from "./build-organization.mjs";
import { capPagePhotos, galleryImageNodes } from "./build-destination-schema.mjs";

const PRODUCTION_ORIGIN = "https://javavolcano-touroperator.com";

// Bali-origin PDPs have one fallback image; Surabaya-origin splits by
// whether the route ever touches Ijen — matches the two divergent
// FALLBACK_IMAGE constants in jvto-web's tours/from-bali/[slug]/page.tsx
// and tours/from-surabaya/[slug]/page.tsx as of 2026-08-20 (design spec
// Bagian 3: "struktur menyalin field yang sudah dipakai jvto-web sekarang").
const SURABAYA_BROMO_ONLY_SLUGS = new Set([
  "bromo-1d1n",
  "bromo-2d1n",
  "taman-safari-prigen-bromo-madakaripura-3d2n",
]);

function stripHtml(html) {
  if (!html) return "";
  return String(html).replace(/<[^>]*>?/gm, "");
}

function calculateEndTime(startTime, durationMinutes) {
  if (!startTime) return "17:00";
  try {
    const [hoursPart, minutesPart] = startTime.split(":");
    const date = new Date();
    date.setHours(parseInt(hoursPart, 10), parseInt(minutesPart, 10) + (durationMinutes ?? 0));
    return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  } catch {
    return startTime;
  }
}

// A TouristAttraction gets a url only when a destination page exists for it. The slug used to be
// derived from the activity name alone, so 322 of 348 attraction urls (".../destinations/transit-stop",
// ".../destinations/bromo-hotel") pointed at pages that return 404.
// The visit itself ("Ijen Tour Experience", "Bromo Jeep Tour Experience", "Madakaripura Trekking") names its
// destination without matching the slug, so those stops never joined the pillar entity. A stop maps by keyword
// ONLY when its name says it is the visit (experience/trek/hike/jeep/sunrise/blue fire), never for hotel,
// meal or transfer lines, so no url points at a place the stop is not.
const DESTINATION_KEYWORDS = [
  [/\bijen\b/i, "ijen-crater"],
  [/\bbromo\b/i, "mount-bromo"],
  [/tumpak\s*sewu/i, "tumpak-sewu-waterfall"],
  [/madakaripura/i, "madakaripura-waterfall"],
  [/papuma/i, "papuma-beach"],
];
const VISIT_WORDS = /\b(tour experience|experience|trek|trekking|hike|hiking|jeep|sunrise|blue fire|crater visit|waterfall visit|beach visit)\b/i;
const NOT_A_VISIT = /\b(hotel|homestay|check-?in|check-?out|breakfast|lunch|dinner|transfer|journey|arrival|return|screening)\b/i;

function getDestinationUrl(name, destinationSlugs) {
  const text = String(name || "");
  const slug = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
  if (destinationSlugs?.has(slug)) return `${PRODUCTION_ORIGIN}/destinations/${slug}`;
  if (!VISIT_WORDS.test(text) || NOT_A_VISIT.test(text)) return undefined;
  const hit = DESTINATION_KEYWORDS.find(([re, s]) => re.test(text) && destinationSlugs?.has(s));
  return hit ? `${PRODUCTION_ORIGIN}/destinations/${hit[1]}` : undefined;
}

function optionalUrl(url) {
  return url ? { url } : {};
}

function absoluteImage(rawPath) {
  return rawPath.startsWith("http") ? rawPath : `${PRODUCTION_ORIGIN}${rawPath}`;
}

function fallbackImage(route, originCity) {
  if (originCity === "Surabaya") {
    const bareSlug = route.split("/").pop() ?? "";
    return SURABAYA_BROMO_ONLY_SLUGS.has(bareSlug)
      ? `${PRODUCTION_ORIGIN}/assets/img/hero/home.webp`
      : `${PRODUCTION_ORIGIN}/ops/ijen-geopark-briefing.png`;
  }
  return `${PRODUCTION_ORIGIN}/ops/ijen-geopark-briefing.png`;
}

function buildDayNode(dayItem, pageUrl, destinationSlugs) {
  const dayId = `${pageUrl}#day-${dayItem.day}`;
  const activities = dayItem.activities ?? [];
  const firstActivity = activities[0];
  const lastActivity = activities[activities.length - 1];
  const departureTime = firstActivity?.timeWindow || "08:00";
  const arrivalTime = lastActivity
    ? calculateEndTime(lastActivity.timeWindow || "18:00", lastActivity.durationMinutes ?? 0)
    : "18:00";

  return {
    "@id": dayId,
    "@type": "TouristTrip",
    name: `Day ${dayItem.day}: ${dayItem.title}`,
    description: dayItem.summary,
    departureTime,
    arrivalTime,
    itinerary: {
      "@type": "ItemList",
      itemListElement: activities.map((act, index) => {
        const destUrl = getDestinationUrl(act.location || act.name || "", destinationSlugs);
        return {
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "TouristAttraction",
            name: act.name,
            description: act.description,
            ...optionalUrl(destUrl),
            // Joins the day's stop to the destination pillar's own entity (P1-GRAPH-IDS).
            // Carries @type + url so it is a cross-page node, not a bare in-page reference
            // (validate-schema's dangling-reference check, same rule as jvto-web resolveGlobalEntityNodes).
            ...(destUrl
              ? { containedInPlace: { "@type": "TouristAttraction", "@id": `${destUrl}#attraction`, url: destUrl } }
              : {}),
          },
        };
      }),
    },
    provider: { "@id": ORG_ID },
    partOfTrip: { "@id": `${pageUrl}#tour` },
  };
}

// Statuses an availability adapter may report, mapped to schema.org ItemAvailability. on_request is deliberately absent:
// it is a request to ask, not a stock level, so it maps to no property (and never to PreOrder).
const AUTHORITATIVE_AVAILABILITY = { available: "https://schema.org/InStock", sold_out: "https://schema.org/SoldOut" };
/** How old an adapter reading may be before it stops counting as authoritative. */
export const AVAILABILITY_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * The schema.org availability a contract's `availability` state allows, or null to omit the property. Only an adapter
 * reading (a status in AUTHORITATIVE_AVAILABILITY with a `checkedAt` no older than AVAILABILITY_MAX_AGE_MS and not in
 * the future) yields a value. on_request, a missing state, an unknown status and a stale or undated reading yield null.
 * No contract carries such a reading today (no adapter exists), so every PDP omits availability.
 */
export function offerAvailability(availability, now = Date.now()) {
  const mapped = AUTHORITATIVE_AVAILABILITY[availability?.status];
  if (!mapped) return null;
  const checkedAt = Date.parse(availability.checkedAt ?? "");
  if (!Number.isFinite(checkedAt) || checkedAt > now || now - checkedAt > AVAILABILITY_MAX_AGE_MS) return null;
  return mapped;
}

/**
 * Builds the TouristTrip (+ nested day TouristTrip nodes) + AggregateOffer
 * nodes for one tour-package PDP, from a parsed <slug>.product-contract.json.
 *
 * Field-for-field port of the inline builder in jvto-web's
 * tours/from-bali/[slug]/page.tsx:182-195,271-303 and the from-surabaya
 * equivalent — NOT a redesign. Two deliberate normalizations over the
 * original (see plan Global Constraints):
 *   1. AggregateOffer is always a separate top-level node with its own @id
 *      (from-bali's original shape, now also used for from-surabaya).
 *   2. WebPage/BreadcrumbList/Product/mainEntityOfPage/subjectOf/mentions
 *      (DefinedTerm augmentation) are out of scope — they stay locally
 *      built in jvto-web.
 *
 * Day nodes are referenced from `touristTripNode.subTrip` and
 * `touristTripNode.itinerary.itemListElement` as bare {"@id": ...} objects
 * (NOT nested full objects — see note at the `subTrip` field below) AND
 * returned standalone (as `dayNodes`) — the caller must push `dayNodes`
 * into the same top-level @graph as `touristTripNode`, otherwise those
 * bare {"@id": "...#day-N"} references dangle (validate-schema.mjs
 * checkDanglingReferences flags any internal #-reference that isn't a
 * top-level graph node).
 *
 * Returns null (no crash) when the product contract is missing the minimum
 * fields a TouristTrip needs.
 */
export function buildTouristTripOfferNodes(pkg, route, { destinationSlugs, imageRights } = {}) {
  if (!pkg?.name || !Array.isArray(pkg.itineraryDays) || pkg.itineraryDays.length === 0) {
    return null;
  }

  const pageUrl = `${PRODUCTION_ORIGIN}${route}`;
  const schemaImageUrl = pkg.imageUrl
    ? absoluteImage(pkg.imageUrl)
    : pkg.gallery?.[0]
      ? absoluteImage(pkg.gallery[0])
      : fallbackImage(route, pkg.originCity);

  // Plan 3A-6b: no static InStock and no synthetic PreOrder. on_request (every product's state while there is no
  // availability adapter) emits no availability at all; only a fresh authoritative reading may.
  const schemaAvailability = offerAvailability(pkg.availability);
  const availabilityProperty = schemaAvailability ? { availability: schemaAvailability } : {};

  const dynamicOffers = (pkg.offers?.tiers ?? []).map((tier) => ({
    "@type": "Offer",
    sku: tier.sku,
    price: tier.pricePerPerson,
    priceCurrency: "IDR",
    eligibleQuantity: {
      "@type": "QuantitativeValue",
      minValue: tier.paxMin,
      ...(tier.paxMax > 0 ? { maxValue: tier.paxMax } : {}),
    },
    // The price is per person (pricing-rules tier.pricePerPerson); say the unit in the graph, not only in the page text.
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: tier.pricePerPerson,
      priceCurrency: "IDR",
      referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitText: "person" },
    },
    ...availabilityProperty,
    url: pageUrl,
  }));

  const dayNodes = pkg.itineraryDays.map((dayItem) => buildDayNode(dayItem, pageUrl, destinationSlugs));

  // Credited crew photos from this package's own departures (fieldGallery[], decision trip-photos-to-web): the
  // same ImageObject shape as the destination galleries, creator = the crew #person, about = this trip. The banner
  // stays first; a photo without src, caption or creator is not emitted (G3).
  const galleryNodes = galleryImageNodes(capPagePhotos(pkg.fieldGallery), `${pageUrl}#tour`, imageRights);

  const touristTripNode = {
    "@id": `${pageUrl}#tour`,
    // The package is a trip and the product sold: one node, so its rating, reviews and sku sit on the Product it is.
    // (TouristTrip itself has no duration, inLanguage, review or aggregateRating in schema.org.)
    "@type": ["TouristTrip", "Product"],
    name: pkg.name,
    description: stripHtml(pkg.description),
    url: pageUrl,
    image: [schemaImageUrl, ...galleryNodes.map((n) => ({ "@id": n["@id"] }))],
    sku: pkg.packageId,
    brand: { "@id": ORG_ID },
    additionalProperty: [
      { "@type": "PropertyValue", name: "Duration", value: `P${pkg.itineraryDays.length}D` },
      { "@type": "PropertyValue", name: "Language", value: "en" },
      ...(pkg.journeyResponsibility?.summary
        ? [{ "@type": "PropertyValue", name: "Journey responsibility", value: pkg.journeyResponsibility.summary }]
        : []),
      ...(pkg.journeyResponsibility?.responsibleTeam
        ? [{ "@type": "PropertyValue", name: "Responsible operating roles", value: pkg.journeyResponsibility.responsibleTeam }]
        : []),
      // The stages the PDP prints as its responsibility timeline, one property each.
      ...(pkg.journeyResponsibility?.stages ?? [])
        .filter((stage) => stage?.stage && stage?.commitment)
        .map((stage) => ({ "@type": "PropertyValue", name: `Journey stage: ${stage.stage}`, value: stage.commitment })),
    ],
    potentialAction: { "@type": "ReserveAction", target: pageUrl },
    // The visible PDP and JSON-LD share one source. audienceFit carries the
    // reasons/preparation shown to travelers; touristType projects only its labels.
    // No fallback is allowed because an invisible or invented audience would violate parity.
    ...(pkg.audienceFit?.length ? { touristType: pkg.audienceFit.map((entry) => entry.label) } : {}),
    tripOrigin: { "@type": "Place", name: pkg.originCity },
    mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
    itinerary: {
      "@type": "ItemList",
      itemListElement: dayNodes.map((day, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: { "@id": day["@id"] },
      })),
    },
    // {"@id"}-only references, not the full nested day-node objects — the day
    // nodes are already emitted as full standalone top-level @graph nodes
    // (see `dayNodes` below), which is what checkDanglingReferences resolves
    // against (validate-schema.mjs:127-153, same pattern `offers` uses).
    // Nesting the full objects here too (the original shape) meant every day
    // node serialized twice per page once jvto-web started spreading the
    // ekosistem @graph verbatim — confirmed +10-17KB of pure duplicate
    // markup per PDP in production.
    subTrip: dayNodes.map((day) => ({ "@id": day["@id"] })),
    provider: { "@id": ORG_ID },
    offers: { "@id": `${pageUrl}#aggregateOffer` },
    identifier: [{ "@type": "PropertyValue", name: "Internal Package ID", value: pkg.packageId }],
  };

  const aggregateOfferNode = {
    "@id": `${pageUrl}#aggregateOffer`,
    "@type": "AggregateOffer",
    priceCurrency: "IDR",
    lowPrice: pkg.offers?.aggregateOffer?.lowPrice,
    highPrice: pkg.offers?.aggregateOffer?.highPrice,
    offerCount: pkg.offers?.tiers?.length ?? 0,
    ...availabilityProperty,
    url: pageUrl,
    offers: dynamicOffers,
  };

  return { touristTripNode, dayNodes, aggregateOfferNode, galleryNodes };
}

/** Evidence documents (evidence-ledger slugs) every tour page cites: the company's own licences. */
const COMPANY_DOCUMENT_SLUGS = ["nib-1102230032918", "tdup-1102230032918"];
/** Added when the tour enters the Kawah Ijen crater area: the screening physician's licence and the access circular. */
const IJEN_DOCUMENT_SLUGS = ["sip-dr-ahmad-irwandanu-2026", "bbksda-surat-edaran-se-1658-ksa-9-2024"];

export const isIjenTour = (pkg) => [pkg.route, pkg.name, pkg.slug].flat().some((value) => /ijen/i.test(String(value ?? "")));
export const tourDocumentSlugs = (pkg) => [...COMPANY_DOCUMENT_SLUGS, ...(isIjenTour(pkg) ? IJEN_DOCUMENT_SLUGS : [])];

/**
 * The tour page's own layer: language, publisher, the date its content last changed (the contract's lastReviewed,
 * falling back to effective_date; never the render time) and the hashed documents it rests on. The page adds what only it knows (name, image, breadcrumb).
 */
export function buildTourWebPageNode(pkg, route, ledger, origin = "https://javavolcano-touroperator.com") {
  const documents = tourDocumentSlugs(pkg).map((slug) => {
    const node = ledger.digitalDocument(slug);
    if (!node) throw new Error(`${route}: evidence ledger holds no document for ${slug}`);
    return node;
  });
  return {
    "@type": "WebPage",
    "@id": `${origin}${route}#webpage`,
    url: `${origin}${route}`,
    inLanguage: "en",
    publisher: { "@id": `${origin}/#organization` },
    ...((pkg.lastReviewed ?? pkg.effective_date) ? { dateModified: pkg.lastReviewed ?? pkg.effective_date } : {}),
    citation: documents,
  };
}
