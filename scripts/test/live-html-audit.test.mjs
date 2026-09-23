// T04 extraction fixtures (2026-09-09).
//
// Every assertion below is a defect the superseded regex audit had. The point
// of the file is not that the new code works — it is that the old code failed
// SILENTLY, reporting a clean type list while measuring nothing. Several blocks
// therefore assert the old behaviour too, so the fixture proves the fix rather
// than merely exercising it.

import assert from "node:assert/strict";
import {
  collectDanglingIds,
  collectDefinedIds,
  collectNodes,
  collectReferences,
  decodeHtmlEntities,
  extractJsonLdBlocks,
  indexById,
  nodeFingerprint,
} from "../lib/extract-jsonld-nodes.mjs";
import { countNodesByType } from "../lib/validate-route-schema-contract.mjs";

const ORIGIN = "https://javavolcano-touroperator.com";

/** The expression the superseded audit used, kept as a control. */
const OLD_REGEX_TYPES = (html) => [
  ...new Set([...html.matchAll(/"@type"\s*:\s*"([^"]+)"/g)].map((m) => m[1])),
];

const ldScript = (json) =>
  `<script type="application/ld+json">${JSON.stringify(json)}</script>`;

// ---------------------------------------------------------------------------
// DoD 1 — two WebPage nodes count as 2.
// The whole task exists because `[...new Set(types)]` made this indistinguishable
// from one WebPage.
{
  const html = ldScript({
    "@context": "https://schema.org",
    "@graph": [
      { "@id": `${ORIGIN}/entity#webpage`, "@type": "WebPage" },
      { "@id": `${ORIGIN}/entity#webpage-2`, "@type": "WebPage" },
    ],
  });
  const { blocks, parseErrors } = extractJsonLdBlocks(html);
  const nodes = collectNodes(blocks);
  const counts = countNodesByType(nodes);

  assert.equal(parseErrors.length, 0);
  assert.equal(nodes.length, 2);
  assert.equal(counts.get("WebPage"), 2, "two WebPage nodes must count as 2, not 1");

  // Control: the old path collapsed both to one name and reported no count.
  assert.deepEqual(OLD_REGEX_TYPES(html), ["WebPage"]);
}

// ---------------------------------------------------------------------------
// DoD 2 — a repeated @id is named.
// T03 cannot see this: it keeps only `#fragment`, in a Set.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@graph": [
          { "@id": `${ORIGIN}/#organization`, "@type": "Organization" },
          { "@id": `${ORIGIN}/#organization`, "@type": "TravelAgency" },
          { "@id": `${ORIGIN}/#website`, "@type": "WebSite" },
        ],
      }),
    ).blocks,
  );
  const { duplicateIds, nodesWithoutId } = indexById(nodes);
  assert.deepEqual(duplicateIds, [`${ORIGIN}/#organization`]);
  assert.equal(nodesWithoutId, 0);
}

// A node with no @id is counted, never silently dropped — dropping it would
// understate nodeCount, which is the number this task exists to get right.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(ldScript({ "@graph": [{ "@type": "WebPage" }] })).blocks,
  );
  assert.equal(nodes.length, 1);
  assert.equal(indexById(nodes).nodesWithoutId, 1);
}

// ---------------------------------------------------------------------------
// DoD 3 — a dangling internal reference is named.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@graph": [
          {
            "@id": `${ORIGIN}/entity#webpage`,
            "@type": "WebPage",
            isPartOf: { "@id": `${ORIGIN}/#website` },
            about: { "@id": `${ORIGIN}/#organization` },
          },
          { "@id": `${ORIGIN}/#organization`, "@type": "Organization" },
        ],
      }),
    ).blocks,
  );
  assert.deepEqual(collectDanglingIds(nodes, { origin: ORIGIN }), [`${ORIGIN}/#website`]);
}

// THE RULE CHANGE, asserted directly. validate-schema.mjs only recognises a
// reference when it is `{ "@id": ... }` and nothing else. jvto-web's
// toOrganizationReference() emits `{"@type","@id"}`, so under the old rule every
// organization stub on every live route was read as a full node and its target
// never checked.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@graph": [
          {
            "@id": `${ORIGIN}/tours/from-bali/x#product`,
            "@type": "Product",
            brand: { "@type": "Organization", "@id": `${ORIGIN}/#organization` },
          },
        ],
      }),
    ).blocks,
  );
  assert.deepEqual(collectReferences(nodes), [`${ORIGIN}/#organization`]);
  assert.deepEqual(collectDanglingIds(nodes, { origin: ORIGIN }), [`${ORIGIN}/#organization`]);
}

// A reference three levels deep is as broken as one at the top.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@graph": [
          {
            "@id": `${ORIGIN}/x#webpage`,
            "@type": "WebPage",
            mainEntity: { "@type": "ItemList", itemListElement: [{ "@type": "ListItem", item: { "@id": `${ORIGIN}/#missing` } }] },
          },
        ],
      }),
    ).blocks,
  );
  assert.deepEqual(collectDanglingIds(nodes, { origin: ORIGIN }), [`${ORIGIN}/#missing`]);
}

// A CROSS-DOCUMENT reference is not dangling. The node lives at that other URL
// and was never meant to be defined here. The first draft of collectDanglingIds
// treated every same-origin id with a fragment as internal and reported 17
// false positives on the homepage alone — every crew member it links to.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@graph": [
          {
            "@id": `${ORIGIN}/#webpage`,
            "@type": "WebPage",
            // defined on another page — out of scope
            mentions: { "@id": `${ORIGIN}/why-jvto/our-team/anjas#person` },
            // site-root fragment — in scope, and absent
            isPartOf: { "@id": `${ORIGIN}/#website` },
          },
        ],
      }),
    ).blocks,
  );
  assert.deepEqual(collectDanglingIds(nodes, { origin: ORIGIN, pageUrl: `${ORIGIN}/` }), [
    `${ORIGIN}/#website`,
  ]);
}

// Same-page fragments are in scope: a node this page references and this page
// is responsible for defining.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@graph": [
          {
            "@id": `${ORIGIN}/entity#webpage`,
            "@type": "CollectionPage",
            about: { "@id": `${ORIGIN}/entity#absent` },
          },
        ],
      }),
    ).blocks,
  );
  assert.deepEqual(collectDanglingIds(nodes, { origin: ORIGIN, pageUrl: `${ORIGIN}/entity` }), [
    `${ORIGIN}/entity#absent`,
  ]);
}

// External entity references are not dangling — they were never resolvable from
// this page's graph, and flagging them would bury the internal ones.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@graph": [
          {
            "@id": `${ORIGIN}/#organization`,
            "@type": "Organization",
            sameAs: { "@id": "https://www.wikidata.org/wiki/Q1234" },
          },
        ],
      }),
    ).blocks,
  );
  assert.deepEqual(collectDanglingIds(nodes, { origin: ORIGIN }), []);
}

// A NESTED node still defines its @id. Verbatim shape of the live
// /why-jvto/reviews/62 graph, fetched 2026-09-10: four top-level nodes, the
// Review carried inside Product.review, and WebPage.mainEntity pointing at it.
//
// Before collectDefinedIds() existed, `defined` was built from top-level nodes
// only, so this returned [".../#review-62"] — on all 233 review detail routes,
// growing by one with every Google Maps review that syncs. A phantom finding
// that no code change could clear is worse than no check at all.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@graph": [
          { "@id": `${ORIGIN}/#organization`, "@type": ["Organization", "TravelAgency"] },
          { "@id": `${ORIGIN}/#website`, "@type": "WebSite" },
          {
            "@id": `${ORIGIN}/why-jvto/reviews/62#webpage`,
            "@type": "WebPage",
            mainEntity: { "@id": `${ORIGIN}/#review-62` },
          },
          {
            "@id": `${ORIGIN}/why-jvto/reviews/62#product`,
            "@type": "Product",
            review: {
              "@id": `${ORIGIN}/#review-62`,
              "@type": "Review",
              reviewBody: "Great trip.",
              itemReviewed: { "@id": `${ORIGIN}/#organization` },
            },
          },
        ],
      }),
    ).blocks,
  );
  const opts = { origin: ORIGIN, pageUrl: `${ORIGIN}/why-jvto/reviews/62` };
  assert.deepEqual(collectDanglingIds(nodes, opts), []);
  assert.ok(collectDefinedIds(nodes).has(`${ORIGIN}/#review-62`));

  // CONTROL 1 — the old rule, reconstructed. If this ever stops reporting the
  // reference, the fixture has drifted and the test above proves nothing.
  const topLevelOnly = new Set(nodes.map((n) => n["@id"]));
  assert.equal(topLevelOnly.has(`${ORIGIN}/#review-62`), false);

  // CONTROL 2 — collectNodes() must NOT have widened. typeCounts feeds the T03
  // contract; a nested Review counted as a page-level node would move every
  // singleton and forbidden-type check on every route.
  assert.equal(nodes.length, 4);
  assert.equal(countNodesByType(nodes).get("Review") ?? 0, 0);
}

// A nested node that is only a REFERENCE defines nothing. Without this, every
// reference would resolve itself and the check would never fire again.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@graph": [
          {
            "@id": `${ORIGIN}/x#webpage`,
            "@type": "WebPage",
            mainEntity: { "@id": `${ORIGIN}/#review-99`, "@type": "Review" },
          },
        ],
      }),
    ).blocks,
  );
  assert.deepEqual(collectDanglingIds(nodes, { origin: ORIGIN }), [`${ORIGIN}/#review-99`]);
}

// ---------------------------------------------------------------------------
// DoD 4 — array-valued @type. The undisclosed defect: the old regex matched
// this ZERO times, so ekosistem's Organization node was invisible on every
// route while the audit still printed a tidy type list.
{
  const html = ldScript({
    "@graph": [
      {
        "@id": `${ORIGIN}/#organization`,
        "@type": ["Organization", "TravelAgency", "LocalBusiness"],
      },
    ],
  });
  const counts = countNodesByType(collectNodes(extractJsonLdBlocks(html).blocks));

  assert.equal(counts.get("Organization"), 1);
  assert.equal(counts.get("TravelAgency"), 1);
  assert.equal(counts.get("LocalBusiness"), 1);

  // Control: zero, not one, not three. Nothing at all.
  assert.deepEqual(OLD_REGEX_TYPES(html), [], "the superseded regex saw array @type as nothing");
}

// ---------------------------------------------------------------------------
// DoD 5 — a malformed block is recorded, never thrown.
// One bad page must not end a 307-route sweep.
{
  const html = `${ldScript({ "@type": "WebSite", "@id": `${ORIGIN}/#website` })}<script type="application/ld+json">{ "@type": "WebPage", }</script>`;
  const { blocks, parseErrors } = extractJsonLdBlocks(html);

  assert.equal(blocks.length, 1);
  assert.equal(parseErrors.length, 1);
  assert.equal(parseErrors[0].blockIndex, 1);
  assert.ok(parseErrors[0].message.length > 0);
  assert.equal(collectNodes(blocks).length, 1);
}

// ---------------------------------------------------------------------------
// DoD 6 — a nested @graph is entered.
// The backlog's own collectTopLevelNodes returns value["@graph"] unwalked, so
// the inner node would be lost; jvto-web's flattenNodes has the same gap.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@graph": [
          { "@id": `${ORIGIN}/x#webpage`, "@type": "WebPage" },
          { "@graph": [{ "@id": `${ORIGIN}/x#deep`, "@type": "BreadcrumbList" }] },
        ],
      }),
    ).blocks,
  );
  assert.equal(nodes.length, 2);
  assert.ok(nodes.some((n) => n["@type"] === "BreadcrumbList"), "nested @graph must be walked");
}

// A top-level ARRAY block. jvto-web's flattenNodes pushes the array itself as
// one bogus node, so a two-node page measured as one node of no type.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      `<script type="application/ld+json">${JSON.stringify([
        { "@id": `${ORIGIN}/a#webpage`, "@type": "WebPage" },
        { "@id": `${ORIGIN}/a#crumb`, "@type": "BreadcrumbList" },
      ])}</script>`,
    ).blocks,
  );
  assert.equal(nodes.length, 2);
}

// A wrapper carrying BOTH @graph and its own @type is itself a node.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@type": "CollectionPage",
        "@id": `${ORIGIN}/entity#webpage`,
        "@graph": [{ "@id": `${ORIGIN}/#website`, "@type": "WebSite" }],
      }),
    ).blocks,
  );
  assert.equal(nodes.length, 2);
}

// Nested sub-nodes are NOT top-level. A Review inside a Product belongs to the
// Product; counting it as top-level would break every singleton check.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@graph": [
          {
            "@id": `${ORIGIN}/p#product`,
            "@type": "Product",
            review: [{ "@type": "Review", reviewRating: { "@type": "Rating", ratingValue: 5 } }],
          },
        ],
      }),
    ).blocks,
  );
  assert.equal(nodes.length, 1);
  assert.equal(countNodesByType(nodes).get("Review"), undefined);
}

// ---------------------------------------------------------------------------
// Extraction is scoped to the script tag. The superseded regex read the whole
// document, so RSC flight payload text counted as schema — a page with no
// JSON-LD at all could report types.
{
  const html = `<div>{"@type":"FakeFromFlightPayload"}</div>${ldScript({ "@type": "WebPage", "@id": `${ORIGIN}/x#webpage` })}<script>const s = '{"@type":"AlsoFake"}';</script>`;
  const counts = countNodesByType(collectNodes(extractJsonLdBlocks(html).blocks));

  assert.deepEqual([...counts.keys()], ["WebPage"]);
  // Control: the old path picked up both impostors.
  assert.deepEqual(OLD_REGEX_TYPES(html).sort(), ["AlsoFake", "FakeFromFlightPayload", "WebPage"]);
}

// Attribute order and single quotes are tolerated. jvto-web's own extractor
// requires exactly `<script type="application/ld+json"` and would go to zero
// blocks — silently — the day an emitter adds an attribute before `type`.
{
  const one = `<script id="ld" type='application/ld+json' data-x>${JSON.stringify({ "@type": "WebSite", "@id": `${ORIGIN}/#website` })}</script>`;
  assert.equal(extractJsonLdBlocks(one).blocks.length, 1);
  assert.equal(extractJsonLdBlocks(`<SCRIPT TYPE="APPLICATION/LD+JSON">{"@type":"WebPage"}</SCRIPT>`).blocks.length, 1);
}

// Empty and absent input return empty, never throw.
{
  assert.deepEqual(extractJsonLdBlocks("").blocks, []);
  assert.deepEqual(extractJsonLdBlocks(null).parseErrors, []);
  assert.deepEqual(collectNodes(undefined), []);
  assert.deepEqual(collectDanglingIds([], {}), []);
}

// ---------------------------------------------------------------------------
// Entity decoding is a fallback, not a pre-pass. Running it first would corrupt
// valid JSON whose string values legitimately contain `&amp;`.
{
  const preserved = collectNodes(
    extractJsonLdBlocks(ldScript({ "@type": "WebPage", name: "Bromo &amp; Ijen" })).blocks,
  );
  assert.equal(preserved[0].name, "Bromo &amp; Ijen", "valid JSON must not be entity-decoded");

  assert.equal(decodeHtmlEntities("a &amp; b &lt;c&gt;"), "a & b <c>");
}

// ---------------------------------------------------------------------------
// Fingerprints. Key order is not drift; @type order is not drift; a changed
// value IS drift; and array order that carries meaning stays significant.
{
  const a = { "@id": `${ORIGIN}/#organization`, "@type": ["Organization", "TravelAgency"], name: "JVTO" };
  const b = { name: "JVTO", "@type": ["TravelAgency", "Organization"], "@id": `${ORIGIN}/#organization` };
  assert.equal(nodeFingerprint(a), nodeFingerprint(b));

  const changed = { ...a, name: "JVTO Ltd" };
  assert.notEqual(nodeFingerprint(a), nodeFingerprint(changed));

  const forward = { "@type": "BreadcrumbList", itemListElement: [{ position: 1 }, { position: 2 }] };
  const reversed = { "@type": "BreadcrumbList", itemListElement: [{ position: 2 }, { position: 1 }] };
  assert.notEqual(
    nodeFingerprint(forward),
    nodeFingerprint(reversed),
    "breadcrumb order is content, not key order",
  );
}

// ---------------------------------------------------------------------------
// T04_INDEXBYID_TOPLEVEL_ONLY_GAP (fixed 2026-09-24). indexById() must catch a
// duplicate @id even when one or both copies are nested, not just top-level.
// This is the shape /verify-jvto actually produces for #dr-ahmad-irwandanu:
// defined once at the top level and again inside another node's property.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@graph": [
          { "@id": `${ORIGIN}/verify-jvto#dr-ahmad-irwandanu`, "@type": "Person", name: "dr. Ahmad Irwandanu" },
          {
            "@id": `${ORIGIN}/verify-jvto#organization`,
            "@type": "Organization",
            employee: {
              "@id": `${ORIGIN}/verify-jvto#dr-ahmad-irwandanu`,
              "@type": "Person",
              name: "dr. Ahmad Irwandanu",
            },
          },
        ],
      }),
    ).blocks,
  );
  // Control: collectNodes() must NOT have widened — still exactly 2 top-level
  // nodes, not 3. A nested duplicate is a byId concern, not a typeCounts one.
  assert.equal(nodes.length, 2);

  const { duplicateIds, byId } = indexById(nodes);
  assert.deepEqual(duplicateIds, [`${ORIGIN}/verify-jvto#dr-ahmad-irwandanu`]);
  assert.equal(byId.get(`${ORIGIN}/verify-jvto#dr-ahmad-irwandanu`).length, 2);
}

// A nested {"@id","@type"} pointer to an id must NOT itself register as a
// second definition — only a real (non-pointer) nested node counts.
{
  const nodes = collectNodes(
    extractJsonLdBlocks(
      ldScript({
        "@graph": [
          { "@id": `${ORIGIN}/#organization`, "@type": "Organization" },
          {
            "@id": `${ORIGIN}/entity#webpage`,
            "@type": "WebPage",
            about: { "@id": `${ORIGIN}/#organization`, "@type": "Organization" },
          },
        ],
      }),
    ).blocks,
  );
  const { duplicateIds } = indexById(nodes);
  assert.deepEqual(duplicateIds, [], "a bare {@id,@type} reference is a pointer, not a duplicate definition");
}

console.log("live-html-audit extraction: all assertions passed");
