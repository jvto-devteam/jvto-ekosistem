// Who reviewed which published page (people.json contentReviews, master plan Wave 2, G4). The only source a
// reviewedBy may come from: a page with no scope-"page" entry names no reviewer, whatever its tags or
// meta.eeat say, because a reviewer who did not review is worse than none.
import { readFileSync } from "node:fs";
import path from "node:path";
import { DOCTOR_ID, FOUNDER_ID } from "./schema-evidence-helpers.mjs";

const PEOPLE_PATH = "1-knowledge-and-evidence-core/people-and-crew/people.json";

/** People record id -> the Person @id both repos define. */
export const REVIEWER_ENTITY_IDS = { "dr-ahmad-irwandanu": DOCTOR_ID, "agung-sambuko": FOUNDER_ID };

export function loadContentReviews(root) {
  const people = JSON.parse(readFileSync(path.join(root, PEOPLE_PATH), "utf8"));
  return Array.isArray(people.contentReviews?.entries) ? people.contentReviews.entries : [];
}

/** The @id of the person who reviewed the whole page at `route`, or null. */
export function pageReviewerId(entries, route) {
  const entry = (entries ?? []).find((e) => e.route === route && e.scope === "page");
  return entry ? REVIEWER_ENTITY_IDS[entry.reviewer] ?? null : null;
}
