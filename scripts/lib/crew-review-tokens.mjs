/**
 * Crew profile copy used to hard-code "Named in 21 guest reviews across Google
 * and Trustpilot", which went stale on every review sync and contradicted the
 * live review list on the same page (9 of 11 profiles). The source now carries
 * {CREW_REVIEW_COUNT} and {CREW_REVIEW_PLATFORMS}; both are derived here from the
 * reviews corpus, and build-person.mjs reads crewReviewCount for the Person's
 * interactionStatistic, so the sentence and the graph cannot disagree. (The
 * per-person Review nodes this once mirrored were removed 2026-12-08, T35.)
 */

function namingReviews(code, reviews) {
  if (!code || !Array.isArray(reviews)) return [];
  return reviews.filter(
    (r) => Array.isArray(r.crewCodes) && r.crewCodes.includes(code) && typeof r.review === "string" && r.review.trim(),
  );
}

export function crewReviewCount(code, reviews) {
  return namingReviews(code, reviews).length;
}

/** "Google", "Google and Trustpilot", "Google, TripAdvisor and Trustpilot" (alphabetical). */
export function crewReviewPlatforms(code, reviews) {
  const names = [...new Set(namingReviews(code, reviews).map((r) => r.platform).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  );
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function resolveCrewTokens(source, reviews) {
  const text = source.meta?.answerFirst;
  if (typeof text !== "string" || !/\{CREW_REVIEW_(COUNT|PLATFORMS)\}/.test(text)) return source;
  const code = source.route?.match(/^\/why-jvto\/our-team\/([^/]+)$/)?.[1];
  const count = crewReviewCount(code, reviews);
  const platforms = crewReviewPlatforms(code, reviews);
  if (!count || !platforms) {
    throw new Error(`crew review tokens on ${source.route} resolve to nothing — refusing to emit a zero or a guess`);
  }
  const answerFirst = text.replaceAll("{CREW_REVIEW_COUNT}", String(count)).replaceAll("{CREW_REVIEW_PLATFORMS}", platforms);
  return { ...source, meta: { ...source.meta, answerFirst } };
}
