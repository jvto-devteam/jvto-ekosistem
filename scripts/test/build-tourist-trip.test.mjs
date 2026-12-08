import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { AVAILABILITY_MAX_AGE_MS, buildTouristTripOfferNodes, buildTourWebPageNode, offerAvailability } from "../lib/build-tourist-trip.mjs";

const FULL_PKG = {
  name: "3 Day Bromo & Ijen Volcano Discovery from Bali",
  packageId: "package-BALI-3D2N-001",
  description: "<p>Cross-island volcano route.</p>",
  originCity: "Bali",
  imageUrl: "/uploads/3-day-bromo-ijen-volcano-discovery-from-bali_1.webp",
  gallery: ["/uploads/3-day-bromo-ijen-volcano-discovery-from-bali_0.webp"],
  audienceFit: [
    {
      audienceId: "volcano-focused-route",
      label: "Travelers focused on East Java's volcano landscapes",
      dimension: "interest",
      fitReason: "The route is centered on volcano landscapes.",
      tripEvidence: ["Bromo and Ijen"],
      preparationNeeded: ["Prepare for early starts."],
      evidenceRefs: ["test-product-contract.json"],
    },
  ],
  marketing: { perfectFor: ["Legacy label that must not drive schema"] },
  offers: {
    aggregateOffer: { lowPrice: 2850000, highPrice: 7500000 },
    tiers: [
      { sku: "package-BALI-3D2N-001-1", paxMin: 11, paxMax: 0, pricePerPerson: 2850000 },
      { sku: "package-BALI-3D2N-001-6", paxMin: 2, paxMax: 2, pricePerPerson: 4050000 },
    ],
  },
  itineraryDays: [
    {
      day: 1,
      title: "Bali to the Bromo Side via East Java Crossing",
      summary: "Cross-island positioning day.",
      activities: [
        { type: "TravelAction", name: "Bali Morning Pick-up to Gilimanuk", description: "Morning pick up.", timeWindow: "08:00", durationMinutes: 240 },
        { type: "CheckInAction", name: "Bromo Hotel Check-in", description: "Check in and rest.", location: "Bromo Hotel", timeWindow: "19:00", durationMinutes: 10 },
      ],
    },
    {
      day: 2,
      title: "Ijen Climb and Return to Bali",
      summary: "Ijen segment then return.",
      activities: [
        { type: "TouristAttractionVisit", name: "Ijen sunrise hike", description: "Hike to the viewpoint.", location: "Ijen Area", timeWindow: "02:00", durationMinutes: 360 },
      ],
    },
  ],
};

const ROUTE = "/tours/from-bali/bromo-ijen-3d2n";
const PAGE_URL = "https://javavolcano-touroperator.com/tours/from-bali/bromo-ijen-3d2n";

{
  const result = buildTouristTripOfferNodes(FULL_PKG, ROUTE);
  assert.ok(result, "full data must build successfully");
  const { touristTripNode, dayNodes, aggregateOfferNode } = result;

  // TouristTrip required fields
  assert.equal(touristTripNode["@id"], `${PAGE_URL}#tour`);
  assert.deepEqual(touristTripNode["@type"], ["TouristTrip", "Product"], "the package is a trip and the product sold");
  assert.equal(touristTripNode.name, FULL_PKG.name);
  assert.equal(touristTripNode.url, PAGE_URL);
  assert.equal(touristTripNode.description, "Cross-island volcano route.", "description must be HTML-stripped");
  assert.deepEqual(touristTripNode.image, [`https://javavolcano-touroperator.com${FULL_PKG.imageUrl}`]);
  // duration and inLanguage are not TouristTrip properties; they live on the Product the node is.
  assert.equal(touristTripNode.duration, undefined);
  assert.equal(touristTripNode.inLanguage, undefined);
  assert.deepEqual(touristTripNode.additionalProperty, [
    { "@type": "PropertyValue", name: "Duration", value: "P2D" },
    { "@type": "PropertyValue", name: "Language", value: "en" },
  ]);
  assert.equal(touristTripNode.sku, FULL_PKG.packageId);
  assert.deepEqual(touristTripNode.brand, { "@id": "https://javavolcano-touroperator.com/#organization" });
  assert.deepEqual(touristTripNode.potentialAction, { "@type": "ReserveAction", target: PAGE_URL });
  assert.deepEqual(touristTripNode.touristType, FULL_PKG.audienceFit.map((entry) => entry.label));
  assert.deepEqual(touristTripNode.tripOrigin, { "@type": "Place", name: "Bali" });
  assert.deepEqual(touristTripNode.mainEntityOfPage, { "@id": `${PAGE_URL}#webpage` });
  assert.deepEqual(touristTripNode.provider, { "@id": "https://javavolcano-touroperator.com/#organization" });
  assert.deepEqual(touristTripNode.offers, { "@id": `${PAGE_URL}#aggregateOffer` });
  assert.deepEqual(touristTripNode.identifier, [
    { "@type": "PropertyValue", name: "Internal Package ID", value: "package-BALI-3D2N-001" },
  ]);

  // subTrip holds bare {"@id"} references to the day nodes, NOT the full
  // nested objects — the day nodes themselves are still emitted as full
  // standalone top-level nodes (asserted via `dayNodes` below), which is
  // what checkDanglingReferences resolves subTrip's references against.
  // Nesting full objects here too would duplicate every day node's markup
  // on every consuming page (the bug this reference shape fixes).
  assert.equal(touristTripNode.subTrip.length, 2);
  assert.deepEqual(touristTripNode.subTrip, [
    { "@id": `${PAGE_URL}#day-1` },
    { "@id": `${PAGE_URL}#day-2` },
  ]);
  assert.deepEqual(Object.keys(touristTripNode.subTrip[0]), ["@id"], "subTrip entries must be bare @id references, not full day-node objects");
  assert.deepEqual(touristTripNode.itinerary.itemListElement, [
    { "@type": "ListItem", position: 1, item: { "@id": `${PAGE_URL}#day-1` } },
    { "@type": "ListItem", position: 2, item: { "@id": `${PAGE_URL}#day-2` } },
  ]);

  // day nodes are proper standalone TouristTrip nodes (needed so the bare
  // {"@id"} references above resolve inside ekosistem's own graph — see
  // Global Constraints / validate-schema.mjs's checkDanglingReferences)
  assert.equal(dayNodes.length, 2);
  assert.equal(dayNodes[0]["@type"], "TouristTrip");
  assert.equal(dayNodes[0]["@id"], `${PAGE_URL}#day-1`);
  assert.equal(dayNodes[0].name, "Day 1: Bali to the Bromo Side via East Java Crossing");
  assert.equal(dayNodes[0].departureTime, "08:00");
  assert.equal(dayNodes[0].arrivalTime, "19:10", "arrival = last activity's timeWindow + durationMinutes");
  assert.deepEqual(dayNodes[0].provider, { "@id": "https://javavolcano-touroperator.com/#organization" });
  assert.deepEqual(dayNodes[0].partOfTrip, { "@id": `${PAGE_URL}#tour` });
  assert.equal(dayNodes[0].itinerary.itemListElement.length, 2);
  assert.equal(dayNodes[0].itinerary.itemListElement[0].item["@type"], "TouristAttraction");

  // AggregateOffer required fields
  assert.equal(aggregateOfferNode["@id"], `${PAGE_URL}#aggregateOffer`);
  assert.equal(aggregateOfferNode["@type"], "AggregateOffer");
  assert.equal(aggregateOfferNode.priceCurrency, "IDR");
  assert.equal(aggregateOfferNode.lowPrice, 2850000);
  assert.equal(aggregateOfferNode.highPrice, 7500000);
  assert.equal(aggregateOfferNode.offerCount, 2);
  // FULL_PKG carries no availability state: no InStock, no PreOrder, no property at all (plan 3A-6b).
  assert.ok(!("availability" in aggregateOfferNode), "AggregateOffer must omit availability without an authoritative reading");
  assert.equal(aggregateOfferNode.url, PAGE_URL);
  assert.equal(aggregateOfferNode.offers.length, 2);
  assert.deepEqual(aggregateOfferNode.offers[0], {
    "@type": "Offer",
    sku: "package-BALI-3D2N-001-1",
    price: 2850000,
    priceCurrency: "IDR",
    eligibleQuantity: { "@type": "QuantitativeValue", minValue: 11 },
    // The price is per person: stated as a unit price so a reader that skips the page text still knows the unit.
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: 2850000,
      priceCurrency: "IDR",
      referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitText: "person" },
    },
    url: PAGE_URL,
  });
  assert.deepEqual(aggregateOfferNode.offers[1].eligibleQuantity, { "@type": "QuantitativeValue", minValue: 2, maxValue: 2 });
}

{
  // Missing itineraryDays → graceful skip, not a crash.
  const result = buildTouristTripOfferNodes({ name: "x", offers: { tiers: [] } }, ROUTE);
  assert.equal(result, null);
}

{
  // Missing name → graceful skip.
  const result = buildTouristTripOfferNodes({ itineraryDays: [{ day: 1, activities: [] }] }, ROUTE);
  assert.equal(result, null);
}

{
  // Surabaya-origin, Ijen-relevant slug → Ijen geopark fallback image when no imageUrl/gallery.
  const pkg = { ...FULL_PKG, name: "Ijen route", imageUrl: undefined, gallery: [], originCity: "Surabaya" };
  const result = buildTouristTripOfferNodes(pkg, "/tours/from-surabaya/ijen-2d1n");
  assert.deepEqual(result.touristTripNode.image, ["https://javavolcano-touroperator.com/ops/ijen-geopark-briefing.png"]);
}

{
  // Surabaya-origin, Bromo-only slug → hero fallback image when no imageUrl/gallery.
  const pkg = { ...FULL_PKG, name: "Bromo route", imageUrl: undefined, gallery: [], originCity: "Surabaya" };
  const result = buildTouristTripOfferNodes(pkg, "/tours/from-surabaya/bromo-1d1n");
  assert.deepEqual(result.touristTripNode.image, ["https://javavolcano-touroperator.com/assets/img/hero/home.webp"]);
}

{
  // An attraction links to /destinations/<slug> only when that page exists; it used to link to a
  // 404 for every activity name ("transit-stop", "bromo-hotel").
  const pkg = {
    name: "x",
    originCity: "Bali",
    audienceFit: [],
    marketing: { perfectFor: ["Invented legacy fallback"] },
    itineraryDays: [
      {
        day: 1,
        title: "t",
        summary: "s",
        activities: [
          { name: "Sunrise", location: "Mount Bromo", timeWindow: "03:00", durationMinutes: 60 },
          { name: "Transit stop", location: "Transit Stop", timeWindow: "05:00", durationMinutes: 30 },
        ],
      },
    ],
  };
  const withPages = buildTouristTripOfferNodes(pkg, ROUTE, { destinationSlugs: new Set(["mount-bromo"]) });
  const [linked, unlinked] = withPages.dayNodes[0].itinerary.itemListElement.map((e) => e.item);
  assert.equal(linked.url, "https://javavolcano-touroperator.com/destinations/mount-bromo");
  assert.ok(!("url" in unlinked), "an activity with no destination page must not carry a url");
  const noPages = buildTouristTripOfferNodes(pkg, ROUTE);
  assert.ok(noPages.dayNodes[0].itinerary.itemListElement.every((e) => !("url" in e.item)), "no known destinations means no attraction url");
  // The visit itself joins its pillar by keyword; hotel, meal and transfer lines never do.
  const visits = buildTouristTripOfferNodes(
    { ...pkg, itineraryDays: [{ day: 1, title: "t", summary: "s", activities: [
      { name: "Ijen Tour Experience", timeWindow: "01:00", durationMinutes: 300 },
      { name: "Bromo Hotel Check-in", timeWindow: "15:00", durationMinutes: 30 },
      { name: "Bromo Jeep Tour Experience", timeWindow: "03:00", durationMinutes: 240 },
    ] }] },
    ROUTE,
    { destinationSlugs: new Set(["ijen-crater", "mount-bromo"]) },
  ).dayNodes[0].itinerary.itemListElement.map((e) => e.item);
  assert.equal(visits[0].containedInPlace["@id"], "https://javavolcano-touroperator.com/destinations/ijen-crater#attraction");
  assert.ok(!("url" in visits[1]), "a hotel line must not link to the destination");
  assert.equal(visits[2].url, "https://javavolcano-touroperator.com/destinations/mount-bromo");
  // The audience is never inherited from legacy marketing: an empty audienceFit leaves touristType out.
  assert.ok(!("touristType" in withPages.touristTripNode), "touristType must be omitted when perfectFor is empty");
}

{
  // Availability projection (plan 3A-6b): on_request, missing, unknown, stale, undated or future readings omit the
  // property; only a fresh adapter reading maps to schema.org. PreOrder is never produced.
  const now = Date.parse("2026-10-26T00:00:00Z");
  const fresh = new Date(now - 60 * 60 * 1000).toISOString();
  assert.equal(offerAvailability({ status: "on_request", instantConfirmationEligible: false }, now), null);
  assert.equal(offerAvailability({ status: "on_request", checkedAt: fresh }, now), null);
  assert.equal(offerAvailability(undefined, now), null);
  assert.equal(offerAvailability({ status: "preorder", checkedAt: fresh }, now), null);
  assert.equal(offerAvailability({ status: "available" }, now), null, "undated reading is not authoritative");
  assert.equal(offerAvailability({ status: "available", checkedAt: new Date(now - AVAILABILITY_MAX_AGE_MS - 1).toISOString() }, now), null);
  assert.equal(offerAvailability({ status: "available", checkedAt: new Date(now + 60_000).toISOString() }, now), null);
  assert.equal(offerAvailability({ status: "available", checkedAt: fresh }, now), "https://schema.org/InStock");
  assert.equal(offerAvailability({ status: "sold_out", checkedAt: fresh }, now), "https://schema.org/SoldOut");

  const onRequest = buildTouristTripOfferNodes({ ...FULL_PKG, availability: { status: "on_request" } }, ROUTE);
  assert.ok(!("availability" in onRequest.aggregateOfferNode));
  assert.ok(onRequest.aggregateOfferNode.offers.every((offer) => !("availability" in offer)));
  assert.doesNotMatch(JSON.stringify(onRequest), /InStock|PreOrder/);

  const live = buildTouristTripOfferNodes({ ...FULL_PKG, availability: { status: "available", checkedAt: new Date().toISOString() } }, ROUTE);
  assert.equal(live.aggregateOfferNode.availability, "https://schema.org/InStock");
  assert.ok(live.aggregateOfferNode.offers.every((offer) => offer.availability === "https://schema.org/InStock"));
}

// fieldGallery (decision trip-photos-to-web): one credited ImageObject per photo, about the trip, listed after the
// banner; a photo without a creator is not emitted. No fieldGallery = the banner alone, unchanged.
{
  const SITE = "https://javavolcano-touroperator.com";
  const rights = { licensePath: "/policy/image-license", acquireLicensePath: "/policy/image-license" };
  const pkg = {
    ...FULL_PKG,
    fieldGallery: [
      { src: "/images/trips/mount-bromo/tp-0123456789ab.webp", caption: "Sunrise over the Bromo caldera", creator: "boy", credit: "Photo: Boy, JVTO guide", uploadDate: "2026-09-13", width: 1200, height: 1500, sha256: "a".repeat(64) },
      { src: "/images/trips/mount-bromo/tp-ba9876543210.webp", caption: "No creator", creator: "" },
    ],
  };
  const result = buildTouristTripOfferNodes(pkg, ROUTE, { imageRights: rights });
  assert.equal(result.galleryNodes.length, 1);
  const [node] = result.galleryNodes;
  assert.equal(node["@type"], "ImageObject");
  assert.equal(node.creator["@id"], `${SITE}/why-jvto/our-team/boy#person`);
  assert.equal(node.about["@id"], `${SITE}${ROUTE}#tour`);
  assert.equal(node.license, `${SITE}/policy/image-license`);
  assert.equal(result.touristTripNode.image.length, 2);
  assert.deepEqual(result.touristTripNode.image[1], { "@id": node["@id"] });

  const plain = buildTouristTripOfferNodes(FULL_PKG, ROUTE);
  assert.deepEqual(plain.galleryNodes, []);
  assert.equal(plain.touristTripNode.image.length, 1);
}

// WebPage dateModified is the date the page content last changed (contract lastReviewed), not the
// 2026-08-07 data-extraction date in effective_date (GSC project 1, 2026-12-07).
{
  const ledger = { digitalDocument: (slug) => ({ "@id": `#doc-${slug}` }) };
  const route = "/tours/from-bali/bromo-ijen-3d2n";
  const both = buildTourWebPageNode({ slug: "tours/from-bali/bromo-ijen-3d2n", effective_date: "2026-08-07", lastReviewed: "2026-12-07" }, route, ledger);
  assert.equal(both.dateModified, "2026-12-07");
  const legacy = buildTourWebPageNode({ slug: "tours/from-bali/bromo-ijen-3d2n", effective_date: "2026-08-07" }, route, ledger);
  assert.equal(legacy.dateModified, "2026-08-07");
}

// Every published tour contract states lastReviewed, an ISO date not earlier than its effective_date.
{
  const dir = new URL("../../2-product-and-commercial-core/tour-products/", import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith(".product-contract.json"));
  assert.ok(files.length >= 17, `expected >= 17 tour contracts, got ${files.length}`);
  for (const f of files) {
    const c = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
    assert.match(String(c.lastReviewed), /^\d{4}-\d{2}-\d{2}$/, `${f}: lastReviewed missing or not YYYY-MM-DD`);
    assert.ok(!c.effective_date || c.lastReviewed >= c.effective_date, `${f}: lastReviewed ${c.lastReviewed} precedes effective_date ${c.effective_date}`);
  }
}

console.log("build-tourist-trip.test.mjs: all assertions passed");
