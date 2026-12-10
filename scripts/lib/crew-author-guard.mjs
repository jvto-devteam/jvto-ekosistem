// Crew-author guard: no review written by a JVTO crew member or the founder may enter the public corpus.
//
// Why: on 2026-12-05 four Trustpilot reviews by authors named like published crew (Yandi Junaidi,
// Ghufrano Septyan, Anjas Setyawan, Rendi Rivaldi) were found and moved to
// archive/reviews-excluded-2026-12-05.json by hand. Nothing stopped the next sync from adding the
// same kind of review again. This module is that stop: sync-google-reviews.mjs drops a new review
// whose author matches, and scripts/test/review-crew-and-default.test.mjs fails if reviews.json
// holds one.
//
// Match rule: the author's FIRST name token equals a crew/leadership name token or alias
// (people.json leadership[].name + alternateNames, crew.roster + crew.unpublished name and code,
// crew.roster[].googleReviewMentions.aliases). First name, because the excluded authors used
// "<crew first name> <family name>" while people.json stores first names only.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

/** Words in a name that are titles, not names. */
const NOT_A_NAME = new Set(["mr", "mrs", "ms", "bripka", "pak", "bu"]);

/**
 * Reviews whose author matches a crew name but that the owner has not yet classified.
 * They stay in reviews.json (removing a review is a data deletion, owner gate) and the test
 * reports them instead of failing. Move an id to the archive file, or delete its entry here
 * with a written reason, once the owner has answered.
 */
export const AUTHOR_CHECK_PENDING = new Map([
  [315, "Kiki C, TripAdvisor 2019-01-19: first name equals guide 'Kiki'; owner to confirm guest or crew (2026-12-10)"],
]);

function nameTokens(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[().,]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !NOT_A_NAME.has(w));
}

/** Every lower-case name token that identifies a JVTO crew member or leader. */
export function crewNameTokens(people) {
  const tokens = new Set();
  const add = (v) => nameTokens(v).forEach((t) => tokens.add(t));
  for (const leader of people?.leadership ?? []) {
    add(leader.name);
    (leader.alternateNames ?? []).forEach(add);
  }
  for (const member of [...(people?.crew?.roster ?? []), ...(people?.crew?.unpublished ?? [])]) {
    add(member.name);
    add(member.code);
    (member.googleReviewMentions?.aliases ?? []).forEach(add);
  }
  return tokens;
}

/** The crew token an author name matches on (its first name token), or null. */
export function crewAuthorMatch(authorName, tokens) {
  const first = nameTokens(authorName)[0];
  return first && tokens.has(first) ? first : null;
}

/** Ids, urls and urlReferences of every review the owner excluded (archive/reviews-excluded-*.json). */
export async function readExcludedReviewKeys(archiveDir) {
  const keys = new Set();
  let files = [];
  try {
    files = (await readdir(archiveDir)).filter((f) => /^reviews-excluded-.*\.json$/.test(f));
  } catch {
    return keys;
  }
  for (const file of files) {
    const doc = JSON.parse(await readFile(path.join(archiveDir, file), "utf8"));
    for (const r of doc.reviews ?? []) {
      for (const k of [r.url, r.urlReference]) if (k) keys.add(String(k));
    }
  }
  return keys;
}
