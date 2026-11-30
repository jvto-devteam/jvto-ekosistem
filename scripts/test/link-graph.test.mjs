// Master plan Wave 2 (R §8.3): the link graph of destinations, travel guides and tours. Problems fail;
// gaps (R3 guide without a destination edge, R7 orphan) are held by a baseline that may only shrink.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildLinkGraph, checkLinkGraph } from "../check-link-graph.mjs";

const graph = buildLinkGraph();
const { problems, gaps } = checkLinkGraph(graph);
assert.deepEqual(problems, [], "link-graph problems");
const known = JSON.parse(readFileSync(new URL("./link-graph-baseline.json", import.meta.url), "utf8")).gaps;
assert.deepEqual(gaps.filter((g) => !known.includes(g)), [], "new link-graph gap: link the page, do not grow the baseline");
assert.deepEqual(known.filter((g) => !gaps.includes(g)), [], "gap closed: node scripts/check-link-graph.mjs --write-baseline");

// The checks fail on a defect, otherwise green proves nothing.
{
  const active = graph.contracts.find((c) => c.status === "active");
  const broken = {
    ...graph,
    edges: [
      ...graph.edges,
      { from: "/travel-guide/faq", to: "/tours/from-bali/no-such-tour", text: "A tour", kind: "body" },
      { from: "/travel-guide/faq", to: `/${active.slug}`, text: "learn more", kind: "body" },
    ],
  };
  const r = checkLinkGraph(broken).problems;
  assert.ok(r.some((p) => p.startsWith("R4") && p.includes("no-such-tour")), "a dead family link fails");
  assert.ok(r.some((p) => p.startsWith("R6")), "a generic anchor fails");
  const inactive = new Map(graph.tourRoutes);
  inactive.set(`/${active.slug}`, { ...active, status: "draft" });
  assert.ok(checkLinkGraph({ ...broken, tourRoutes: inactive }).problems.some((p) => p.includes("product is draft")), "a link to an inactive product fails");
}
// Ijen guide reaches its 13 tours (the applicability edge the travel-guide contract asks for).
assert.equal(graph.edges.filter((e) => e.from === "/travel-guide/ijen-health-screening" && e.kind === "applicable").length, 13);

console.log("link-graph.test.mjs: all assertions passed");
