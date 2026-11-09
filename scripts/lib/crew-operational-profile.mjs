/**
 * Per-crew operational profile, derived from what the repo already holds (S-CREW, 2026-11-09).
 *
 * Every derived field points at its source. Coverage and route familiarity come from the published review corpus
 * (reviews.json, the same records the /why-jvto/reviews/<id> pages render): a destination counts for a person only
 * when a review that names that person describes the destination in the guest's own words, and a route counts only
 * when the review is linked to that tour product. Booking assignment records (4-operations-core/crew-assignment) are
 * not used: the data-exposure registry classifies them internal/personal.
 */

export const REVIEWS_FILE = "1-knowledge-and-evidence-core/credentials-and-public-evidence/reviews.json";
export const DESTINATIONS_FILE = "1-knowledge-and-evidence-core/destination-knowledge/destinations-master.json";

// Destination id + name as destinations-master.json states them; the pattern is how a guest writes the place.
export const DESTINATION_PATTERNS = [
  { id: "2", re: /\bijen\b|blue[- ]?fire|kawah/i },
  { id: "1", re: /\bbromo\b|tengger|penanjakan|king ?kong hill/i },
  { id: "7", re: /tumpak ?sewu|tumpaksewu/i },
  { id: "6", re: /madakaripura/i },
  { id: "9", re: /papuma/i },
  { id: "5", re: /\bmalang\b/i },
  { id: "38", re: /taman safari/i },
  { id: "18", re: /technopark|cocoa/i },
];

export function namingReviews(code, reviews) {
  return reviews.filter(
    (r) => Array.isArray(r.crewCodes) && r.crewCodes.includes(code) && typeof r.review === "string" && r.review.trim(),
  );
}

export function deriveDestinationCoverage(code, reviews, destinations) {
  const named = namingReviews(code, reviews);
  const nameOf = new Map(destinations.map((d) => [String(d.id), d.name]));
  return DESTINATION_PATTERNS.map(({ id, re }) => {
    const ids = named.filter((r) => re.test(r.review)).map((r) => r.id).sort((a, b) => a - b);
    return { destination: nameOf.get(id), destinationId: id, reviewCount: ids.length, sourceRefs: { file: REVIEWS_FILE, basis: "review text names the destination", reviewIds: ids } };
  })
    .filter((e) => e.reviewCount > 0 && e.destination)
    .sort((a, b) => b.reviewCount - a.reviewCount || Number(a.destinationId) - Number(b.destinationId));
}

export function deriveRouteFamiliarity(code, reviews, contractsBySlug) {
  const byRoute = new Map();
  for (const r of namingReviews(code, reviews)) {
    const contract = r.packageSlug ? contractsBySlug.get(r.packageSlug) : null;
    if (!contract) continue;
    if (!byRoute.has(r.packageSlug)) byRoute.set(r.packageSlug, { contract, ids: [] });
    byRoute.get(r.packageSlug).ids.push(r.id);
  }
  return [...byRoute.entries()]
    .map(([slug, { contract, ids }]) => ({
      route: `/${slug}`,
      name: contract.name,
      reviewCount: ids.length,
      sourceRefs: {
        file: REVIEWS_FILE,
        basis: "review linked to this tour product",
        contract: `2-product-and-commercial-core/tour-products/${slug.replaceAll("/", "__")}.product-contract.json`,
        reviewIds: ids.sort((a, b) => a - b),
      },
    }))
    .sort((a, b) => b.reviewCount - a.reviewCount || a.route.localeCompare(b.route));
}
