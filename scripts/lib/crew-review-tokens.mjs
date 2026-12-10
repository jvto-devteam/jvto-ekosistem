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

/**
 * Roster tokens, resolved at render time from people.json's published crew so every
 * output (website page, JSON-LD, knowledge feed, llms.txt) carries the number, not the
 * token. Before 2026-12-10 "7 guides and 4 drivers" and the guide name list were typed in
 * four sources and had to be hand-edited whenever the roster changed.
 *   {CREW_ROSTER_COUNT}  published guides + drivers
 *   {GUIDE_COUNT} / {DRIVER_COUNT}
 *   {GUIDE_NAMES}  published guides in roster order, "Anjas, Gufron, ..."
 */
const ROSTER_TOKEN = /\{(CREW_ROSTER_COUNT|GUIDE_COUNT|DRIVER_COUNT|GUIDE_NAMES)\}/g;

export function rosterTokenValues(publishedCrew) {
  const crew = Array.isArray(publishedCrew) ? publishedCrew : [];
  const guides = crew.filter((m) => m.role === "guide");
  const drivers = crew.filter((m) => m.role === "driver");
  return {
    CREW_ROSTER_COUNT: crew.length,
    GUIDE_COUNT: guides.length,
    DRIVER_COUNT: drivers.length,
    GUIDE_NAMES: guides.map((m) => String(m.name ?? "").trim()).filter(Boolean).join(", "),
  };
}

export function resolveRosterTokens(source, publishedCrew) {
  const values = rosterTokenValues(publishedCrew);
  const walk = (value) => {
    if (typeof value === "string") {
      if (!value.includes("{")) return value;
      return value.replace(ROSTER_TOKEN, (_, key) => {
        const v = values[key];
        if (!v) throw new Error(`roster token {${key}} on ${source.route} resolves to nothing — refusing to emit a zero or a guess`);
        return String(v);
      });
    }
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v)]));
    }
    return value;
  };
  return walk(source);
}
