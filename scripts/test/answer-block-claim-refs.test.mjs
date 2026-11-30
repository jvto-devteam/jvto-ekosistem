// Master plan Wave 2 (G5 traceable claims, G6 query ownership): every destination answer block is checked.
//  - claimRefs: each ref resolves to a trust claim, a narrative claim or a credential key. A block with no
//    ref must be listed in NO_CLAIM below with its reason (general place facts: height, climate, culture,
//    route), and the list may only shrink: an entry that gains refs or is gone fails until it is removed.
//  - firstHand: a block that states first-hand crew experience must cite observationRefs that resolve to
//    field-observations/observations.json (empty today, so no block may be firstHand).
//  - queryOwner: when set, a route in route-output-index.json; when it is another page, the block links it.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const K = "1-knowledge-and-evidence-core";
const read = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), "utf8"));

const known = new Set([
  ...read(`${K}/credentials-and-public-evidence/trust-claims.json`).claims.map((c) => c.id),
  ...read(`${K}/narrative-claims/narrative-claims.json`).claims.map((c) => c.id),
  ...read(`${K}/credentials-and-public-evidence/credentials.json`).credentials.map((c) => c.key),
]);
const observations = new Set(read(`${K}/field-observations/observations.json`).observations.map((o) => o.id));
const routes = new Set(read("5-experience-engine/manifests/route-output-index.json").routes.map((r) => r.route));

const GENERAL = "general place fact (geography, climate, culture or route), not a JVTO claim";
const NO_CLAIM = {
  "ijen-crater#height-location": GENERAL,
  "ijen-crater#best-time": GENERAL,
  "ijen-crater#how-cold-what-to-bring": GENERAL,
  "ijen-crater#miners": GENERAL,
  "ijen-crater#culture-nature": GENERAL,
  "mount-bromo#height-location": GENERAL,
  "mount-bromo#sunrise-viewpoints": GENERAL,
  "mount-bromo#best-time": GENERAL,
  "mount-bromo#tengger-culture": GENERAL,
  "tumpak-sewu-waterfall#height": GENERAL,
  "tumpak-sewu-waterfall#location": GENERAL,
  "tumpak-sewu-waterfall#canyon-descent": GENERAL,
  "tumpak-sewu-waterfall#best-time": GENERAL,
  "tumpak-sewu-waterfall#what-to-wear": GENERAL,
  "madakaripura-waterfall#height-location": GENERAL,
  "madakaripura-waterfall#gajah-mada": GENERAL,
  "madakaripura-waterfall#name-meaning": GENERAL,
  "madakaripura-waterfall#rainbow-light": GENERAL,
  "madakaripura-waterfall#canyon-walk": GENERAL,
  "madakaripura-waterfall#difficulty-who-can-go": GENERAL,
  "madakaripura-waterfall#what-to-wear": GENERAL,
  "madakaripura-waterfall#best-time": GENERAL,
  "papuma-beach#location-height": GENERAL,
  "papuma-beach#name-meaning": GENERAL,
  "papuma-beach#rock-formations": GENERAL,
  "papuma-beach#culture-nature": GENERAL,
  "papuma-beach#best-time": GENERAL,
  "papuma-beach#trails-viewpoints": GENERAL,
  "papuma-beach#combos-route": GENERAL,
};

// The checks must fail on a defect, otherwise green proves nothing.
function problems(slug, blocks) {
  const out = [];
  for (const b of blocks) {
    const where = `${slug}#${b.id}`;
    const refs = b.claimRefs ?? [];
    for (const r of refs) if (!known.has(r)) out.push(`${where}: claimRef "${r}" resolves to nothing`);
    if (!refs.length && !NO_CLAIM[where]) out.push(`${where}: no claimRefs and not in NO_CLAIM`);
    if (refs.length && NO_CLAIM[where]) out.push(`${where}: has claimRefs now, remove it from NO_CLAIM`);
    if (b.firstHand && !(b.observationRefs ?? []).length) out.push(`${where}: firstHand without observationRefs`);
    for (const o of b.observationRefs ?? []) if (!observations.has(o)) out.push(`${where}: observationRef "${o}" resolves to nothing`);
    if (b.queryOwner !== undefined) {
      const self = `/destinations/${slug}`;
      if (!routes.has(b.queryOwner)) out.push(`${where}: queryOwner "${b.queryOwner}" is not a route`);
      else if (b.queryOwner !== self && !`${b.answer} ${b.body_md ?? ""}`.includes(`](${b.queryOwner})`)) out.push(`${where}: does not link its queryOwner ${b.queryOwner}`);
    }
  }
  return out;
}
{
  const ok = { id: "x", answer: "a", claimRefs: ["C1"] };
  assert.deepEqual(problems("t", [ok]), []);
  assert.equal(problems("t", [{ ...ok, claimRefs: ["NOPE"] }]).length, 1, "dangling ref fails");
  assert.equal(problems("t", [{ ...ok, claimRefs: [] }]).length, 1, "unlisted block without refs fails");
  assert.equal(problems("t", [{ ...ok, firstHand: true }]).length, 1, "firstHand without an observation fails");
  assert.equal(problems("t", [{ ...ok, queryOwner: "/nowhere" }]).length, 1, "unknown owner fails");
  assert.equal(problems("t", [{ ...ok, queryOwner: "/travel-guide/ijen-health-screening" }]).length, 1, "owner not linked fails");
  assert.deepEqual(problems("t", [{ ...ok, answer: "see [guide](/travel-guide/ijen-health-screening)", queryOwner: "/travel-guide/ijen-health-screening" }]), []);
}

const DK = `${K}/destination-knowledge`;
const seen = new Set();
const all = [];
for (const f of readdirSync(path.join(ROOT, DK)).filter((n) => n.endsWith(".content.json")).sort()) {
  const slug = f.slice(0, -".content.json".length);
  const blocks = read(`${DK}/${f}`).answerBlocks ?? [];
  blocks.forEach((b) => seen.add(`${slug}#${b.id}`));
  all.push(...problems(slug, blocks));
}
for (const k of Object.keys(NO_CLAIM)) if (!seen.has(k)) all.push(`${k}: listed in NO_CLAIM but the block is gone`);
assert.deepEqual(all, [], "answer-block claim/observation/owner problems");
// Ijen is the Wave 2 slice: every block has an owner.
assert.ok(read(`${DK}/ijen-crater.content.json`).answerBlocks.every((b) => b.queryOwner), "every Ijen block declares queryOwner");

console.log("answer-block-claim-refs.test.mjs: all assertions passed");
