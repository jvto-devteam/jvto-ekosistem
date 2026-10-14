/**
 * The "what guests say about each crew member" table on /why-jvto/our-team.
 *
 * The page used to hand-type this table: invented archetype labels ("Precision Professional"), internal database ids,
 * and a quote attributed from memory. It is now generated from what the repo already holds: the review corpus
 * (count and years per person, the same filter as the Review nodes on the profile) and one verbatim quote per person
 * chosen in the page source (pageContent.crewQuotes). A quote that is not in the named review, or a review that does
 * not name that person, stops the render: nothing is paraphrased and nothing is attributed by guess.
 */
import { crewReviewCount } from "./crew-review-tokens.mjs";

export const CREW_EVIDENCE_TOKEN = "{CREW_EVIDENCE_TABLE}";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const squash = (s) => String(s).replace(/\\n/g, " ").replace(/\s+/g, " ").trim();

function namingReviews(code, reviews) {
  return reviews.filter(
    (r) => Array.isArray(r.crewCodes) && r.crewCodes.includes(code) && typeof r.review === "string" && r.review.trim(),
  );
}

function years(code, reviews) {
  const ys = namingReviews(code, reviews).map((r) => Number(String(r.date).slice(0, 4))).filter(Boolean);
  const first = Math.min(...ys);
  const last = Math.max(...ys);
  return first === last ? String(first) : `${first}–${last}`;
}

function when(date) {
  const d = String(date).slice(0, 10);
  return `${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
}

export function buildCrewEvidenceTable({ roster, reviews, quotes }) {
  const byCode = new Map((quotes ?? []).map((q) => [q.code, q]));
  const rows = roster.map((member) => {
    const entry = byCode.get(member.code);
    if (!entry) throw new Error(`crew evidence: no quote chosen for ${member.code} in pageContent.crewQuotes`);
    const review = reviews.find((r) => r.id === entry.reviewId);
    if (!review) throw new Error(`crew evidence: review ${entry.reviewId} for ${member.code} is not in the corpus`);
    if (!Array.isArray(review.crewCodes) || !review.crewCodes.includes(member.code)) {
      throw new Error(`crew evidence: review ${entry.reviewId} does not name ${member.code}`);
    }
    if (!squash(review.review).includes(squash(entry.quote))) {
      throw new Error(`crew evidence: the quote for ${member.code} is not verbatim in review ${entry.reviewId}`);
    }
    const count = crewReviewCount(member.code, reviews);
    const guest = String(review.customerName ?? "").trim().split(/\s+/)[0].replace(/_$/, "");
    const attribution = `${guest}, ${review.platform}, ${when(review.date)}`;
    return `| [${member.name}](/why-jvto/our-team/${member.code}) | ${count} reviews, ${years(member.code, reviews)} | *"${squash(entry.quote)}"* (${attribution}) |`;
  });
  return ["| Crew | Named in | In a guest's words |", "|---|---|---|", ...rows].join("\n");
}

/** Replaces CREW_EVIDENCE_TOKEN in the page's markdown blocks. Pages without the token are returned untouched. */
export function resolveCrewEvidence(source, reviews, roster) {
  const sections = source.content?.payload?.sections;
  if (!Array.isArray(sections) || !JSON.stringify(sections).includes(CREW_EVIDENCE_TOKEN)) return source;
  const table = buildCrewEvidenceTable({ roster, reviews, quotes: source.content.payload.pageContent?.crewQuotes });
  const swap = (value) => (typeof value === "string" ? value.replaceAll(CREW_EVIDENCE_TOKEN, table) : value);
  const resolved = sections.map((section) => ({
    ...section,
    blocks: (section.blocks ?? []).map((block) => ({ ...block, body_md: swap(block.body_md) })),
  }));
  return { ...source, content: { ...source.content, payload: { ...source.content.payload, sections: resolved } } };
}
