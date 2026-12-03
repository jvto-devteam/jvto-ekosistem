import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const core = "1-knowledge-and-evidence-core";
const ledger = readJson(`${core}/credentials-and-public-evidence/corroboration-ledger.json`);
const credentials = readJson(`${core}/credentials-and-public-evidence/credentials.json`).credentials;
const entities = new Set(readJson(`${core}/organization-identity/external-entities.json`).records.map((r) => r.key));

// Every credential has a row: corroborated with independent pages, or open with an empty list (never dropped).
{
  const keys = new Set(ledger.facts.map((f) => f.credentialKey).filter(Boolean));
  for (const c of credentials) assert.ok(keys.has(c.key), `${c.key}: credential has a ledger row (open if nothing confirms it yet)`);
  assert.equal(new Set(ledger.facts.map((f) => f.factId)).size, ledger.facts.length, "factId is unique");
}

// A source is independent: not JVTO's own domain, recorded in an owner file, and its entity (when named) exists.
{
  for (const f of ledger.facts) {
    assert.ok(f.statement && f.statement.length > 20, `${f.factId}: has a statement`);
    assert.equal(f.status, f.independentSources.length ? "corroborated" : "open", `${f.factId}: status follows the source list`);
    if (f.status === "open") assert.ok(f.openNote, `${f.factId}: an open row says what is missing`);
    for (const s of f.independentSources) {
      const host = new URL(s.url).hostname;
      assert.ok(!host.endsWith("javavolcano-touroperator.com"), `${f.factId}: ${host} is not JVTO's own site`);
      assert.ok(s.publisher && s.kind && s.recordedIn, `${f.factId}: source names publisher, kind and where it is recorded`);
      if (s.entityKey) assert.ok(entities.has(s.entityKey), `${f.factId}: entityKey ${s.entityKey} is in external-entities.json`);
    }
  }
}

// Destination pillars: every answer block sits in exactly one declared group, and the operational card points at blocks.
{
  for (const slug of ["ijen-crater", "mount-bromo", "tumpak-sewu-waterfall"]) {
    const d = readJson(`${core}/destination-knowledge/${slug}.content.json`);
    const groups = new Set(d.answerGroups.map((g) => g.id));
    for (const g of d.answerGroups) assert.ok(g.label && g.label_id, `${slug}/${g.id}: EN and ID label`);
    const ids = new Set(d.answerBlocks.map((b) => b.id));
    for (const b of d.answerBlocks) assert.ok(groups.has(b.group), `${slug}/${b.id}: group ${b.group} is declared`);
    for (const g of groups) assert.ok(d.answerBlocks.some((b) => b.group === g), `${slug}/${g}: group is not empty`);
    for (const r of d.operationalCard.requirements) {
      assert.ok(r.text && r.text_id, `${slug}: requirement has EN and ID text`);
      assert.ok(ids.has(r.anchor), `${slug}: requirement anchor ${r.anchor} is an answer block`);
    }
    assert.ok(Array.isArray(d.gallery), `${slug}: gallery slot exists (empty until photos with a creator arrive)`);
    // Credit is a roster #person (creator) or, when no published crew member is on record, the organisation (credit).
    for (const p of d.gallery) assert.ok(p.src && p.caption && (p.creator || p.credit), `${slug}: gallery photo names its creator or credit`);
  }
}

// Locked Ijen facts (owner 2026-11-27): no BBKSDA "park clearance" claim, no unsourced Hutan Mati or miner count.
{
  const text = readFileSync(path.join(root, `${core}/destination-knowledge/ijen-crater.content.json`), "utf8");
  for (const banned of ["park clearance", "izin kawasan dari BBKSDA", "Hutan Mati", "200 to 300 miners", "200 sampai 300"]) {
    assert.ok(!text.includes(banned), `ijen-crater: "${banned}" is not published (decision ijen-unsourced-facts-locked)`);
  }
}

console.log("corroboration-ledger.test.mjs: all assertions passed");
