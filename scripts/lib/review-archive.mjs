// Public home of a review since 2026-11-27 (decision review-permalinks-consolidated, state/goals.json): its anchor
// on the paginated review archive, /why-jvto/reviews/page/N#review-<id>. 25 reviews per page in ascending id order,
// so a review keeps its page when new ones are synced. Mirrors jvto-web src/lib/reviews/reviewArchive.ts; the two
// must agree (scripts/test/review-archive.test.mjs checks the numbers). The old /why-jvto/reviews/<id> URL 308s to
// this anchor, and stays the review's @id so existing graph references do not change.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REVIEWS_PER_ARCHIVE_PAGE = 25;
export const REVIEW_ARCHIVE_PREFIX = "/why-jvto/reviews/page";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const REVIEWS_PATH = "1-knowledge-and-evidence-core/credentials-and-public-evidence/reviews.json";

let pageById = null;
function pages() {
  if (!pageById) {
    const reviews = JSON.parse(readFileSync(path.join(ROOT, REVIEWS_PATH), "utf8")).reviews ?? [];
    const ids = reviews.map((r) => Number(r.id)).filter(Number.isFinite).sort((a, b) => a - b);
    pageById = new Map(ids.map((id, index) => [id, Math.floor(index / REVIEWS_PER_ARCHIVE_PAGE) + 1]));
  }
  return pageById;
}

export function archivePageCount() {
  return Math.ceil(pages().size / REVIEWS_PER_ARCHIVE_PAGE);
}

/** Archive anchor URL for a review id; the old permalink when the id is not in reviews.json (test fixtures). */
export function reviewArchiveUrl(id, baseUrl) {
  const page = pages().get(Number(id));
  return page ? `${baseUrl}${REVIEW_ARCHIVE_PREFIX}/${page}#review-${id}` : `${baseUrl}/why-jvto/reviews/${id}`;
}
