import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { i18nFiles, overlayUnits, sourceUnits } from "../lib/i18n-source-hash.mjs";

// Locked facts survive translation (master plan Wave 4). Every Indonesian unit of every i18n.id overlay
// (destinations, travel guides, tour hubs; one list in scripts/lib/i18n-source-hash.mjs) is checked against
// its English unit:
// - no validity window for the surat sehat (no source states one; mirrors pdp-derived-faq.test.mjs),
// - no conditional framing of the Ijen screening (mandatory for every guest since 2026-07-06),
// - "Lifetime Package Credit" stays in English, SE.35 and SE.1658 citations stay one-for-one,
// plus module parity: the Ijen health-safety blocks and health_certificate_coordination exist in Indonesian,
// and the health-screening guide translates every section and FAQ it owns.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const strings = (v, out = []) => {
  if (typeof v === "string") out.push(v);
  else if (v && typeof v === "object") for (const x of Object.values(v)) strings(x, out);
  return out;
};
const textOf = (v) => strings(v).join("\n");
const sentences = (text) => text.split(/(?<=[.!?])\s+|\n+/);
const count = (text, re) => (text.match(re) ?? []).length;

const VALIDITY = /masa berlaku|berlaku selama|berlaku hingga|berlaku sampai/i;
const CERT = /surat (keterangan )?sehat|surat keterangan dokter/i;
const NEGATION = /\b(tidak|tanpa|bukan)\b/i;
const DURATION = /\d+\s*(jam|hari|minggu|bulan|tahun)\b/i;
/** Sentences that give the surat sehat a validity window. A sentence saying none is published is allowed. */
function validityWindowSentences(text) {
  return sentences(text).filter((s) => VALIDITY.test(s) && CERT.test(s) && (!NEGATION.test(s) || DURATION.test(s)));
}
const CONDITIONAL = /\b(jika|bila|apabila|kalau)\s+(diperlukan|dibutuhkan|berlaku)\b|\bbila perlu\b/i;
const conditionalSentences = (text) => sentences(text).filter((s) => CONDITIONAL.test(s));
const PARITY = [
  ["SE.35", /SE\.\s?35\b/g],
  ["SE.1658", /SE\.\s?1658\b/g],
  ["Lifetime Package Credit", /Lifetime Package Credit/g],
];
/** Labels whose occurrence count differs between the English and the Indonesian unit. */
const parityGaps = (en, id) => PARITY.filter(([, re]) => count(en, re) !== count(id, re)).map(([label]) => label);

// Self-test of the detectors on defect fixtures.
{
  assert.equal(validityWindowSentences("Surat keterangan sehat berlaku selama 3 hari.").length, 1);
  assert.equal(validityWindowSentences("Masa berlaku surat sehat adalah 24 jam sejak diterbitkan.").length, 1);
  assert.equal(validityWindowSentences("JVTO tidak mencantumkan masa berlaku surat sehat; setiap tamu diperiksa.").length, 0);
  assert.equal(validityWindowSentences("Tanda tangan elektronik BSrE berlaku sah.").length, 0);
  assert.equal(conditionalSentences("Pemeriksaan kesehatan dilakukan jika diperlukan.").length, 1);
  assert.equal(conditionalSentences("Pemeriksaan kesehatan wajib bagi setiap tamu.").length, 0);
  assert.deepEqual(parityGaps("SE.35/K2 and SE.1658/K2", "SE.35/K2 saja"), ["SE.1658"]);
  assert.deepEqual(parityGaps("Lifetime Package Credit", "Kredit Paket Seumur Hidup"), ["Lifetime Package Credit"]);
  assert.deepEqual(parityGaps("SE.35/K2", "SE.35/K2"), []);
}

// Every unit of every overlay.
const overlays = [];
for (const { family, name, file } of i18nFiles(root)) {
  const src = readJson(file);
  const ov = src.i18n?.id;
  if (!ov) continue;
  overlays.push({ family, name, src, ov });
  const en = sourceUnits(family, src, ov);
  for (const [key, value] of overlayUnits(family, ov)) {
    const label = `${name} ${key}`;
    const idText = textOf(value);
    const enText = textOf(en.get(key));
    assert.deepEqual(validityWindowSentences(idText), [], `${label}: states a validity window for the surat sehat`);
    assert.deepEqual(conditionalSentences(idText), [], `${label}: conditional screening framing (screening is mandatory for every guest)`);
    assert.deepEqual(parityGaps(enText, idText), [], `${label}: SE.35 / SE.1658 / Lifetime Package Credit not carried one-for-one from English`);
  }
}
assert.ok(overlays.length >= 8, `expected the 8 Wave 4 overlays, found ${overlays.length}`);

// Module parity: the Ijen health-safety group and the health-certificate coordination card.
{
  const ijen = readJson(path.join(root, "1-knowledge-and-evidence-core/destination-knowledge/ijen-crater.content.json"));
  const idIds = new Set((ijen.i18n?.id?.answerBlocks ?? []).map((b) => b.id));
  const safety = (ijen.answerBlocks ?? []).filter((b) => b.group === "health-safety").map((b) => b.id);
  for (const id of ["health-certificate-mandatory", "health-screening-how", "gas-mask", "who-can-hike-age", "is-ijen-dangerous", "how-cold-what-to-bring"]) {
    assert.ok(safety.includes(id), `ijen-crater: ${id} is no longer in group health-safety (update this list)`);
  }
  for (const id of safety) assert.ok(idIds.has(id), `ijen-crater: health-safety block ${id} has no Indonesian block`);
  assert.ok(ijen.health_certificate_coordination, "ijen-crater: English health_certificate_coordination is gone");
  const hcc = ijen.i18n.id.health_certificate_coordination;
  for (const k of ["heading", "paragraph", "linkLabel"]) assert.ok(hcc?.[k]?.trim(), `ijen-crater i18n.id.health_certificate_coordination.${k} is missing`);
  assert.equal(hcc.linkHref, undefined, "ijen-crater: the Indonesian card links the English route; do not copy linkHref");
}

// The health-screening guide: Indonesian covers every section and FAQ of the page that owns the question,
// and inherits (never overrides) the English evidence documents, SE.1658 included (document-citations.test.mjs).
{
  const guide = overlays.find((o) => o.family === "guide" && o.name === "ijen-health-screening.source.json");
  assert.ok(guide, "travel-guide/ijen-health-screening.source.json has no i18n.id overlay");
  const { src, ov } = guide;
  assert.ok(src.meta?.scope?.answers, "ijen-health-screening: meta.scope.answers is gone");
  assert.ok(ov.meta?.answerFirst?.trim(), "ijen-health-screening: Indonesian answerFirst missing");
  const idSections = new Set((ov.sections ?? []).filter((s) => s.title?.trim() && s.body_md?.trim()).map((s) => s.id));
  for (const s of src.content.payload.sections) assert.ok(idSections.has(s.id), `ijen-health-screening: section ${s.id} has no Indonesian title + body`);
  assert.equal((ov.faq ?? []).length, src.faq.payload.items.length, "ijen-health-screening: Indonesian FAQ count differs from English");
  assert.ok(src.meta.evidenceDocumentSlugs.includes("bbksda-surat-edaran-se-1658-ksa-9-2024"), "ijen-health-screening: English no longer cites SE.1658");
  assert.equal(ov.meta.evidenceDocumentSlugs, undefined, "ijen-health-screening: the overlay must not override evidenceDocumentSlugs");
  for (const s of ov.sections) for (const k of ["claimIds", "blocks", "dataRef"]) assert.equal(s[k], undefined, `ijen-health-screening: overlay section ${s.id} carries ${k} (taken from English)`);
}

console.log("i18n-locked-facts.test.mjs: all assertions passed");
