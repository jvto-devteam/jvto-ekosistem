// Guards the external-profile drafts (S-EXT): retired facts and prohibited wording never
// reach a profile draft, every draft names the NIB and links the Proof Library, the drafts
// on disk are exactly what the generator renders from the SSOT, and the parity diff covers
// every channel in organization.json sameAs that the snapshot lists.
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { RETIRED_STRINGS, POLICE_TERM, loadSsot, buildDrafts, renderDraft, buildDiff } from "../external-parity.mjs";

const ROOT = process.cwd();
const DRAFT_DIR = path.join(ROOT, "5-experience-engine", "evidence-amplification", "external-drafts");
const STATE_DIR = path.join(ROOT, "state", "external-parity");
const governance = JSON.parse(await readFile(path.join(ROOT, "1-knowledge-and-evidence-core/evidence-amplification/governance.json"), "utf8"));
const banned = [...RETIRED_STRINGS, ...Object.values(governance.prohibitedWording).flat()];
const NIB = "1102230032918";
const SPRIN = "Sprin/4954/XI/2020";

function violations(text) {
  const lower = text.toLowerCase();
  const out = banned.filter((b) => lower.includes(b.toLowerCase())).map((b) => `contains "${b}"`);
  if (!text.includes(NIB)) out.push(`does not name NIB ${NIB}`);
  if (!text.includes("/verify-jvto")) out.push("does not link /verify-jvto");
  // Owner rule 2026-11-09: exact term, evidence beside it (same sentence).
  const termSentence = text.split(/(?<=[.!?])\s+/).find((x) => x.includes(POLICE_TERM));
  if (!termSentence) out.push(`does not use "${POLICE_TERM}"`);
  else if (!termSentence.includes(SPRIN)) out.push(`"${POLICE_TERM}" without ${SPRIN} beside it`);
  return out;
}

// The checker itself must catch a bad draft (red case), and pass a good one.
{
  const bad = "Java Volcano Tour Operator, based in Surabaya since 2016, NIB 0220001393513, maximum safety with expert guide teams.";
  const v = violations(bad);
  for (const expected of ['contains "2016"', 'contains "based in Surabaya"', 'contains "0220001393513"', 'contains "maximum safety"', 'contains "expert guide"', `does not name NIB ${NIB}`, "does not link /verify-jvto"]) {
    assert.ok(v.includes(expected), `checker missed: ${expected}`);
  }
  assert.ok(v.includes(`does not use "${POLICE_TERM}"`), "checker missed the missing police term");
  assert.ok(violations(`NIB ${NIB}, /verify-jvto. ${POLICE_TERM} tours. Order ${SPRIN}.`).includes(`"${POLICE_TERM}" without ${SPRIN} beside it`));
  assert.ok(violations(`NIB ${NIB}, /verify-jvto. Tourist Police Led, order ${SPRIN}.`).includes(`does not use "${POLICE_TERM}"`), "reworded term must fail");
  assert.deepEqual(violations(`PT Java Volcano Rendezvous, NIB ${NIB}. ${POLICE_TERM}: order ${SPRIN}. Proof: https://javavolcano-touroperator.com/verify-jvto`), []);
}

// Every governance prohibitedWording phrase is in the banned list (no silent drop).
{
  for (const phrases of Object.values(governance.prohibitedWording)) {
    for (const p of phrases) assert.ok(banned.includes(p), `governance phrase not enforced: ${p}`);
  }
  assert.ok(banned.length >= RETIRED_STRINGS.length + 10);
}

const files = (await readdir(DRAFT_DIR)).filter((f) => f.endsWith(".md")).sort();
const ssot = await loadSsot();
const drafts = buildDrafts(ssot);

// One draft per channel, and every committed draft passes the checker.
{
  assert.deepEqual(files, Object.keys(drafts).map((k) => `${k}.md`).sort());
  for (const f of files) {
    const text = await readFile(path.join(DRAFT_DIR, f), "utf8");
    assert.deepEqual(violations(text), [], `${f}: ${violations(text).join("; ")}`);
  }
}

// Drafts on disk equal the generator's output (no hand edits; SSOT changes need a re-run).
{
  for (const [key, d] of Object.entries(drafts)) {
    const onDisk = (await readFile(path.join(DRAFT_DIR, `${key}.md`), "utf8")).replace(/\r\n/g, "\n");
    assert.equal(onDisk, renderDraft(key, d), `${key}.md is stale: run node scripts/external-parity.mjs`);
  }
}

// Every block stays inside its character limit and carries the SSOT legal name somewhere in the draft.
{
  for (const [key, d] of Object.entries(drafts)) {
    for (const b of d.blocks) assert.ok([...b.text].length <= b.limit, `${key} / ${b.field} over limit`);
    assert.ok(d.blocks.some((b) => b.text.includes(ssot.legalName)), `${key}: legal name missing`);
    assert.ok(d.url, `${key}: profile URL not found in organization.json sameAs`);
  }
}

// The committed diff covers every snapshot channel and matches a fresh diff of the same snapshot.
{
  const snaps = (await readdir(STATE_DIR)).filter((f) => /^snapshot-.*\.json$/.test(f)).sort();
  assert.ok(snaps.length >= 1, "no external-parity snapshot");
  const snapshot = JSON.parse(await readFile(path.join(STATE_DIR, snaps.at(-1)), "utf8"));
  const diff = JSON.parse(await readFile(path.join(STATE_DIR, `diff-${snapshot.capturedAt}.json`), "utf8"));
  const fresh = buildDiff(snapshot, ssot);
  assert.deepEqual(Object.keys(diff.channels).sort(), Object.keys(drafts).sort());
  for (const [name, ch] of Object.entries(fresh.channels)) {
    assert.deepEqual(diff.channels[name].facts, ch.facts, `diff-${snapshot.capturedAt}.json is stale for ${name}`);
    assert.ok(diff.channels[name].inSameAs, `${name}: URL not in organization.json sameAs`);
  }
}

console.log("external-drafts.test.mjs: all assertions passed");
