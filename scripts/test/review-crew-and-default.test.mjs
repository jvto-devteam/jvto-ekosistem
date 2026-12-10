// Reviews, 2026-12-10: Google Maps is the one primary public review platform; no review by a JVTO crew member or the
// founder is in the public corpus; and no JSON-LD Review is about JVTO itself or a person. Each rule is proven with
// an injected defect first, then run on the real files.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { AUTHOR_CHECK_PENDING, crewAuthorMatch, crewNameTokens } from "../lib/crew-author-guard.mjs";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const readJson = (rel) => JSON.parse(readFileSync(`${ROOT}${rel}`, "utf8"));
const EVIDENCE = "1-knowledge-and-evidence-core/credentials-and-public-evidence";
const PAGES = "5-experience-engine/json-ld/pages";

/** Problems with the primary-platform rule. */
export function primaryDefects(doc) {
  const primary = (doc.profiles ?? []).filter((p) => p.isPrimary === true).map((p) => p.platform);
  const out = [];
  if (primary.length !== 1 || primary[0] !== "Google Maps") out.push(`primary platform(s): ${JSON.stringify(primary)}`);
  if (doc.profiles?.[0]?.platform !== "Google Maps") out.push("Google Maps is not listed first");
  return out;
}

/** Review nodes in one graph whose itemReviewed is JVTO's Organization or a Person. */
export function selfOrPersonReviews(graph) {
  const nodes = Array.isArray(graph?.["@graph"]) ? graph["@graph"] : [].concat(graph ?? []);
  const typeById = new Map(nodes.filter((n) => n?.["@id"]).map((n) => [n["@id"], [].concat(n["@type"] ?? [])]));
  const bad = [];
  const walk = (n) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== "object") return;
    if ([].concat(n["@type"] ?? []).includes("Review") && n.itemReviewed) {
      const it = n.itemReviewed;
      const id = String(it["@id"] ?? "");
      const types = [...[].concat(it["@type"] ?? []), ...(typeById.get(id) ?? [])];
      if (/#organization$|#person$/.test(id) || types.some((t) => ["Organization", "TravelAgency", "LocalBusiness", "Person"].includes(t))) {
        bad.push(n["@id"] ?? "(review without @id)");
      }
    }
    Object.values(n).forEach(walk);
  };
  walk(nodes);
  return bad;
}

const people = readJson("1-knowledge-and-evidence-core/people-and-crew/people.json");
const tokens = crewNameTokens(people);

// Injected defects.
{
  assert.deepEqual(primaryDefects({ profiles: [{ platform: "Google Maps", isPrimary: true }, { platform: "Trustpilot", isPrimary: false }] }), []);
  assert.ok(primaryDefects({ profiles: [{ platform: "Trustpilot", isPrimary: true }, { platform: "Google Maps", isPrimary: false }] }).length >= 1);
  assert.ok(primaryDefects({ profiles: [{ platform: "Google Maps", isPrimary: true }, { platform: "Trustpilot", isPrimary: true }] }).length >= 1);

  // The 2026-12-05 exclusions are caught by the guard (first name + family name, and the Ghufrano alias).
  for (const name of ["Yandi Junaidi", "Ghufrano Septyan", "Anjas Setyawan", "Rendi Rivaldi", "Agung Sambuko"]) {
    assert.ok(crewAuthorMatch(name, tokens), `${name} is recognised as crew or founder`);
  }
  for (const name of ["HuiYuan Yeoh", "Anonymous", "", "Sarah Johnson"]) assert.equal(crewAuthorMatch(name, tokens), null, `${name} is a guest`);

  const org = "https://javavolcano-touroperator.com/#organization";
  assert.deepEqual(selfOrPersonReviews({ "@graph": [{ "@type": "Review", "@id": "r", itemReviewed: { "@id": "https://x/tours/a#tour" } }] }), []);
  assert.deepEqual(selfOrPersonReviews({ "@graph": [{ "@type": "Review", "@id": "r", itemReviewed: { "@id": org } }] }), ["r"]);
  assert.deepEqual(selfOrPersonReviews({ "@graph": [{ "@type": "TravelAgency", "@id": "x" }, { "@type": "Review", "@id": "r", itemReviewed: { "@id": "x" } }] }), ["r"]);
  assert.deepEqual(selfOrPersonReviews({ "@graph": [{ "@type": "Review", "@id": "p", itemReviewed: { "@type": "Person", name: "Kiki" } }] }), ["p"]);
}

// Real files.
{
  assert.deepEqual(primaryDefects(readJson(`${EVIDENCE}/review-platforms.json`)), []);

  const reviews = readJson(`${EVIDENCE}/reviews.json`).reviews;
  const authored = reviews
    .map((r) => ({ id: r.id, name: r.customerName, token: crewAuthorMatch(r.customerName, tokens) }))
    .filter((r) => r.token);
  const unexplained = authored.filter((r) => !AUTHOR_CHECK_PENDING.has(r.id));
  assert.deepEqual(unexplained, [], "a review whose author is named like JVTO crew is in the public corpus");
  for (const r of authored) console.log(`  pending owner check: review ${r.id} (${r.name}) — ${AUTHOR_CHECK_PENDING.get(r.id)}`);
  // A pending entry that no longer matches anything is stale and must be removed.
  for (const id of AUTHOR_CHECK_PENDING.keys()) assert.ok(authored.some((r) => r.id === id), `AUTHOR_CHECK_PENDING ${id} no longer matches: remove it`);

  let reviewNodes = 0;
  const bad = [];
  for (const f of readdirSync(`${ROOT}${PAGES}`).filter((x) => x.endsWith(".schema-output.json"))) {
    const graph = readJson(`${PAGES}/${f}`).json_ld;
    reviewNodes += (JSON.stringify(graph).match(/"@type":"Review"/g) ?? []).length;
    for (const id of selfOrPersonReviews(graph)) bad.push(`${f}: ${id}`);
  }
  assert.ok(reviewNodes > 50, `expected the PDP and review-archive Review nodes, found ${reviewNodes}`);
  assert.deepEqual(bad, [], "Review nodes about JVTO's own Organization or a Person");
}

console.log("review-crew-and-default.test.mjs: all assertions passed");
