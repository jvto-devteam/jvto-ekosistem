import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { REVIEWS_PER_ARCHIVE_PAGE, archivePageCount, reviewArchiveUrl } from "../lib/review-archive.mjs";
import { buildReviewDetailReviewNode, buildHubReviewItemList } from "../lib/review-schema/build-review-nodes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const reviews = JSON.parse(readFileSync(path.join(root, "1-knowledge-and-evidence-core/credentials-and-public-evidence/reviews.json"), "utf8")).reviews;
const BASE = "https://javavolcano-touroperator.com";
const ids = reviews.map((r) => r.id).sort((a, b) => a - b);

// Same arithmetic as jvto-web src/lib/reviews/reviewArchive.ts: 25 per page, ascending id.
{
  assert.equal(REVIEWS_PER_ARCHIVE_PAGE, 25);
  assert.equal(archivePageCount(), Math.ceil(reviews.length / 25));
  assert.equal(reviewArchiveUrl(ids[0], BASE), `${BASE}/why-jvto/reviews/page/1#review-${ids[0]}`);
  assert.equal(reviewArchiveUrl(ids[25], BASE), `${BASE}/why-jvto/reviews/page/2#review-${ids[25]}`);
  const last = ids[ids.length - 1];
  assert.equal(reviewArchiveUrl(last, BASE), `${BASE}/why-jvto/reviews/page/${archivePageCount()}#review-${last}`);
  assert.equal(reviewArchiveUrl(999999999, BASE), `${BASE}/why-jvto/reviews/999999999`, "unknown id keeps the permalink");
}

// The Review node keeps its permalink @id (stable identifier) and points url at the archive anchor; the hub list too.
{
  const review = reviews.find((r) => r.id === ids[30]);
  const node = buildReviewDetailReviewNode(review, { baseUrl: BASE, crewRoster: [] });
  assert.equal(node["@id"], `${BASE}/why-jvto/reviews/${review.id}#review`);
  assert.equal(node.url, reviewArchiveUrl(review.id, BASE));
  const list = buildHubReviewItemList(reviews, { baseUrl: BASE });
  assert.ok(list.itemListElement.every((item) => /\/why-jvto\/reviews\/page\/\d+#review-\d+$/.test(item.url)), "hub list points at archive anchors");
}

// The deploy revalidates the archive pages and the Indonesian pillars (neither is in route-output-index.json).
{
  const workflow = readFileSync(path.join(root, ".github/workflows/deploy-vps.yml"), "utf8");
  assert.ok(workflow.includes("/why-jvto/reviews/page/${page}"), "deploy revalidates the review archive pages");
  assert.ok(workflow.includes("/id/destinations/${"), "deploy revalidates the /id/ pillars");
}

console.log("review-archive.test.mjs: all assertions passed");
