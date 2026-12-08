import assert from "node:assert/strict";
import { reviewArchiveUrl } from "../../lib/review-archive.mjs";
import {
  buildAggregateRating,
  buildHubReviewItemList,
  buildPdpReviewNodes,
  buildReviewTripStub,
  buildReviewDetailReviewNode,
  isHubEligible,
  isValidStar,
  promoteFirstPlatformPublisher,
  resolveItemReviewed,
  BASE_URL,
  HUB_ROUTE,
} from "../../lib/review-schema/build-review-nodes.mjs";
import { ORG_ID } from "../../lib/build-organization.mjs";

const googleReview = {
  id: 78,
  platform: "Google",
  customerName: "HuiYuan Yeoh",
  date: "2026-07-12",
  star: 5,
  review: "Booked the 4d3n tour to Tumpak Sewu, Mt Bromo and Kawah Ijen from the JVTO website.",
  photos: { source: "Google Business Profile reviewMediaItems", count: 7, items: [] },
  url: "https://business.google.com/n/11306571900359184784/reviews/Ci9DQUlR",
  urlReference: "accounts/113259255222289357013/locations/11306571900359184784/reviews/AbFvOqn",
  packageSlug: null,
  packageName: null,
  crewCodes: ["taufik", "fauzi"],
};

const trustpilotReview = {
  id: 65,
  platform: "Trustpilot",
  customerName: "Patarachai Sereerat",
  date: "2026-01-18",
  star: 5,
  review: "Amazing trip! Had an amazing trip visiting Bromo, Ijen Crater, and Tumpak Sewu Waterfall!",
  photos: null,
  url: "https://www.trustpilot.com/reviews/696ccc50a8dcb95a58473ac5",
  urlReference: "https://www.trustpilot.com/reviews/696ccc50a8dcb95a58473ac5",
  packageSlug: "tours/from-surabaya/ijen-papuma-tumpak-sewu-bromo-4d3n",
  packageName: "4 Day Ijen, Papuma Beach, Tumpak Sewu & Bromo Journey from Surabaya",
  crewCodes: ["yandi", "boy"],
};

const facebookReview = { ...trustpilotReview, id: 999, platform: "Facebook" };
const emptyTextReview = { ...trustpilotReview, id: 998, review: "" };
const noStarReview = { ...trustpilotReview, id: 997, star: null };

// PDP route the two fixtures share for the publisher/url tests below (the hub no
// longer carries Review nodes; the PDP builder applies the same url + publisher rules).
const PDP_ROUTE = trustpilotReview.packageSlug;
const pdpGoogle = { ...googleReview, packageSlug: PDP_ROUTE };
const PDP_URL = `${BASE_URL}/${PDP_ROUTE}`;

// --- buildHubReviewItemList: one ItemList, every record, newest first, each item
// pointing at that review's own detail page (the full Review lives there) ---
{
  const list = buildHubReviewItemList([trustpilotReview, googleReview, emptyTextReview, facebookReview]);
  assert.equal(list["@type"], "ItemList");
  assert.equal(list["@id"], `${BASE_URL}${HUB_ROUTE}#review-index`);
  assert.equal(list.numberOfItems, 4, "every record has a detail page, so none is filtered out");
  assert.equal(list.itemListElement.length, 4);
  assert.deepEqual(
    list.itemListElement[0],
    // id 78 is in reviews.json, so it points at its archive anchor (decision review-permalinks-consolidated).
    { "@type": "ListItem", position: 1, url: reviewArchiveUrl(78, BASE_URL) },
    "newest review (2026-07-12) first",
  );
  assert.deepEqual(list.itemListElement.map((item) => item.position), [1, 2, 3, 4]);
  assert.equal(
    list.itemListElement.some((item) => "review" in item || "item" in item),
    false,
    "list items carry only a URL — no Review node is repeated on the hub",
  );
}

{
  // empty input must not throw — "data kosong" graceful case.
  const list = buildHubReviewItemList([]);
  assert.equal(list.numberOfItems, 0);
  assert.deepEqual(list.itemListElement, []);
}

// --- publicReviewUrl (via the PDP builder): console links dropped, urlReference fallback ---
{
  const nodes = buildPdpReviewNodes([pdpGoogle], PDP_ROUTE);
  assert.equal("url" in nodes[0], false, "business.google.com console links must be omitted from the emitted node");
  assert.deepEqual(nodes[0].publisher, { "@id": `${PDP_URL}#platform-google`, "@type": "Organization" });
}

{
  // url falls back to urlReference when the primary url is absent.
  const nodes = buildPdpReviewNodes([{ ...trustpilotReview, id: 996, url: null }], PDP_ROUTE);
  assert.equal(nodes[0].url, trustpilotReview.urlReference);
}

{
  // neither url nor urlReference present — the url key must be omitted, not null.
  const nodes = buildPdpReviewNodes([{ ...trustpilotReview, id: 995, url: null, urlReference: null }], PDP_ROUTE);
  assert.equal("url" in nodes[0], false);
}

// --- buildReviewDetailReviewNode: one top-level Review per record, unconditional
// (every id in reviews.json gets a detail file — the [id] page reads by id) ---
{
  const review = buildReviewDetailReviewNode(googleReview);
  assert.equal(review["@type"], "Review");
  assert.equal(review["@id"], `${BASE_URL}${HUB_ROUTE}/78#review`, "page-scoped @id");
  assert.equal(review.url, reviewArchiveUrl(78, BASE_URL));
  assert.match(review.url, /\/why-jvto\/reviews\/page\/\d+#review-78$/);
  assert.equal("review" in review || "brand" in review || "name" in review, false, "no Product fields");
  assert.deepEqual(review.reviewRating, { "@type": "Rating", ratingValue: 5, bestRating: 5, worstRating: 1 });
  assert.deepEqual(review.author, { "@type": "Person", name: "HuiYuan Yeoh" });
  assert.equal(review.reviewBody, googleReview.review);
  assert.equal(review.datePublished, googleReview.date, "raw review.date, not a re-derived ISO string");
  assert.deepEqual(review.itemReviewed, { "@id": ORG_ID });
  assert.deepEqual(
    review.publisher,
    { "@id": `${BASE_URL}${HUB_ROUTE}/78#platform-google`, "@type": "Organization", name: "Google" },
    "the detail page's publisher is a FULL node scoped to its own route, and is the actual review platform, never JVTO",
  );
}

// --- promoteFirstPlatformPublisher: exactly one real definition per platform,
// nested inside the FIRST node that uses it; every later same-platform node keeps
// its bare pointer. ---
{
  const nodes = buildPdpReviewNodes([pdpGoogle, trustpilotReview], PDP_ROUTE);
  const promoted = promoteFirstPlatformPublisher(nodes, [pdpGoogle, trustpilotReview]);

  const google = promoted.find((n) => n["@id"] === `${PDP_URL}#review-78`);
  assert.deepEqual(google.publisher, {
    "@id": `${PDP_URL}#platform-google`,
    "@type": "Organization",
    name: "Google",
  });
  const trustpilot = promoted.find((n) => n["@id"] === `${PDP_URL}#review-65`);
  assert.deepEqual(trustpilot.publisher, {
    "@id": `${PDP_URL}#platform-trustpilot`,
    "@type": "Organization",
    name: "Trustpilot",
  });
}

{
  // Two Google reviews: only the first (array order) gets the full node.
  const secondGoogleReview = { ...trustpilotReview, id: 79, platform: "Google", customerName: "Someone Else" };
  const nodes = buildPdpReviewNodes([pdpGoogle, secondGoogleReview], PDP_ROUTE);
  const promoted = promoteFirstPlatformPublisher(nodes, [pdpGoogle, secondGoogleReview]);

  const first = promoted.find((n) => n["@id"] === `${PDP_URL}#review-78`);
  assert.equal(first.publisher.name, "Google", "first Google review keeps the full definition");
  const second = promoted.find((n) => n["@id"] === `${PDP_URL}#review-79`);
  assert.deepEqual(
    second.publisher,
    { "@id": `${PDP_URL}#platform-google`, "@type": "Organization" },
    "second Google review stays a bare pointer — promoting it too would be a second definition",
  );
}

{
  assert.deepEqual(promoteFirstPlatformPublisher([], []), []);
}

// isHubEligible is the eligibility filter the PDP Review nodes use (star >= 1,
// tracked platform, non-empty text); exported so callers need not re-implement it.
{
  assert.equal(isHubEligible(googleReview), true);
  assert.equal(isHubEligible(facebookReview), false, "Facebook is not a tracked platform");
  assert.equal(isHubEligible(emptyTextReview), false, "empty review text is not hub-eligible");
}

{
  // Empty review text (the 14 records that fail the hub's eligibility filter on
  // review text) must omit reviewBody entirely, not assert an empty string as
  // review content.
  const product = buildReviewDetailReviewNode(emptyTextReview);
  assert.equal(
    "reviewBody" in product,
    false,
    "empty review.review must omit reviewBody entirely, not emit reviewBody: ''",
  );
}

{
  // star: 0 is invalid (not nullish, so `??` would let it through) — must still
  // fall back to 5, matching the hub's own >= 1 eligibility rule.
  const product = buildReviewDetailReviewNode({ ...trustpilotReview, star: 0 });
  assert.equal(product.reviewRating.ratingValue, 5);
}

{
  // A non-number star (e.g. a string) must also fall back to 5, not pass through
  // type-inconsistent with the numeric bestRating/worstRating.
  const product = buildReviewDetailReviewNode({ ...trustpilotReview, star: "5" });
  assert.equal(product.reviewRating.ratingValue, 5);
}

{
  // star: 6 is out of range — also invalid, also falls back to 5.
  const product = buildReviewDetailReviewNode({ ...trustpilotReview, star: 6 });
  assert.equal(product.reviewRating.ratingValue, 5);
}

{
  // star missing/null must not crash and must fall back to 5, matching the previous
  // inline builder's `review.star ?? 5`.
  const product = buildReviewDetailReviewNode({ ...trustpilotReview, star: null });
  assert.equal(product.reviewRating.ratingValue, 5);
}

// --- itemReviewed attribution: one named roster crew member -> that Person;
// none / non-roster / several -> the Organization ---
{
  const roster = new Set(["yandi", "boy", "taufik"]);
  const crew = (id) => ({ "@id": `${BASE_URL}/why-jvto/our-team/${id}#person` });
  const org = { "@id": ORG_ID };
  // A review that names no route: the general case (one that names a route is about that tour, tested below).
  const base = { ...trustpilotReview, packageSlug: undefined, packageName: undefined, crewCodes: [] };
  const of = (crewCodes) => resolveItemReviewed({ ...base, crewCodes }, { crewRoster: roster });

  assert.deepEqual(of(["yandi"]), crew("yandi"), "exactly one roster code -> that Person");
  assert.deepEqual(of([]), org, "no crew named -> Organization");
  assert.deepEqual(of(["yandi", "boy"]), org, "guide + driver together is ambiguous -> Organization, never a guess");
  assert.deepEqual(of(["yandi", "yandi"]), crew("yandi"), "a repeated code is still one person");
  assert.deepEqual(of(["juan"]), org, "a crew member outside the published roster is never referenced");
  assert.deepEqual(of(["juan", "taufik"]), crew("taufik"), "non-roster codes do not count as a second name");
  assert.deepEqual(resolveItemReviewed({ ...base, crewCodes: undefined }, { crewRoster: roster }), org, "missing crewCodes");
  assert.deepEqual(resolveItemReviewed({ ...base, crewCodes: ["yandi"] }), org, "no roster supplied -> old behaviour");
  assert.deepEqual(resolveItemReviewed({ ...base, crewCodes: ["yandi"] }, { crewRoster: ["yandi"] }), crew("yandi"), "array roster accepted");

  // The detail Review names the one roster crew member it attributes.
  const single = { ...googleReview, crewCodes: ["taufik"] };
  assert.deepEqual(buildReviewDetailReviewNode(single, { crewRoster: roster }).itemReviewed, crew("taufik"));

  // googleReview names two crew (taufik + fauzi) and no route: not one person, no tour -> the Organization.
  assert.deepEqual(buildReviewDetailReviewNode(googleReview, { crewRoster: new Set(["taufik", "fauzi"]) }).itemReviewed, org);

  // A review that names a route is about that tour (owner decision 2026-10-22) when it names no single guide.
  const tripId = `${BASE_URL}/${trustpilotReview.packageSlug}#tour`;
  assert.deepEqual(buildReviewDetailReviewNode(trustpilotReview, { crewRoster: roster }).itemReviewed, { "@id": tripId }, "guide + driver together, named route -> the tour");
  // One named guide AND a named route: about the guide, and the tour too.
  const both = buildReviewDetailReviewNode({ ...trustpilotReview, crewCodes: ["taufik"] }, { crewRoster: roster });
  assert.deepEqual(both.itemReviewed, crew("taufik"));
  assert.deepEqual(both.about, { "@id": tripId });
  // The page's graph defines the trip it points at (self-contained, never dangling).
  // T34 (audit pack 2026-12-08): a review-archive stub is a trip reference, not a sold Product (no offers on this page).
  assert.equal(buildReviewTripStub(trustpilotReview)["@type"], "TouristTrip");
  assert.equal(buildReviewTripStub(googleReview), null, "no route named -> no trip node");
}

// --- isValidStar: exported so the generator can decide when a present-but-invalid
// star deserves a console.warn before the builder's pure fallback to 5 ---
{
  assert.equal(isValidStar(5), true);
  assert.equal(isValidStar(1), true);
  assert.equal(isValidStar(0), false, "0 is falsy but not nullish — must be treated as invalid, not silently passed through by ??");
  assert.equal(isValidStar(6), false, "out of range");
  assert.equal(isValidStar("5"), false, "non-number must be invalid even if numeric-looking");
  assert.equal(isValidStar(null), false);
  assert.equal(isValidStar(undefined), false);
}

// --- buildAggregateRating: derived from the nodes the page publishes, so a reader
// can reproduce the average from the quotations in front of them ---
{
  const rated = (star) => ({ reviewRating: { "@type": "Rating", ratingValue: String(star) } });

  const mixed = buildAggregateRating([rated(5), rated(5), rated(4)]);
  assert.equal(mixed.ratingValue, 4.7, "mean of 5,5,4 rounds to one decimal");
  assert.equal(mixed.reviewCount, 3);
  assert.equal(mixed.bestRating, 5);
  assert.equal(mixed.worstRating, 1);
  assert.equal(mixed["@type"], "AggregateRating");

  assert.equal(
    buildAggregateRating([rated(5), rated(5)]).ratingValue,
    5,
    "a clean 5 must not publish as 5.0 — the individual ratingValues are written 5",
  );

  assert.equal(
    buildAggregateRating([]),
    null,
    "no reviews means no rating; ratingValue 0 would claim guests rated the tour zero",
  );
  assert.equal(buildAggregateRating(undefined), null);
  assert.equal(
    buildAggregateRating([{ reviewRating: { ratingValue: "not a number" } }]),
    null,
    "a set with no parseable star yields no aggregate rather than NaN",
  );

  // The generator passes every node for the route, not the capped slice, so
  // reviewCount states how many reviews the average actually covers.
  const many = buildAggregateRating(Array.from({ length: 89 }, () => rated(5)));
  assert.equal(many.reviewCount, 89, "count is over the whole attributed set, not PDP_REVIEW_CAP");
}

console.log("build-review-nodes.test.mjs: all assertions passed");
