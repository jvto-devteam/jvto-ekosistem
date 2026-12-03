// Master plan Wave 2 (G7), generalised Wave 4: an Indonesian overlay cannot ship once its English source
// changed, cannot silently skip an English unit, and cannot drop a {TOKEN}. Covers every I18N_FAMILIES file.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expectedSourceHash, i18nFiles, missingUnits, orphanUnits, overlayUnits, sourceUnits, staleFields } from "../lib/i18n-source-hash.mjs";
import { rewriteSourceHash } from "../stamp-i18n-hash.mjs";

// Every file that must carry a complete, current `i18n.id` (Wave 4 scope). Red until that content lands.
const REQUIRED = {
  destination: ["ijen-crater", "mount-bromo", "tumpak-sewu-waterfall", "madakaripura-waterfall", "papuma-beach"],
  guide: ["ijen-health-screening"],
  hub: ["from-bali", "from-surabaya"],
};

const root = fileURLToPath(new URL("../..", import.meta.url));
const stem = (name) => name.replace(/\.(content|source)\.json$/, "");
const TOKEN = /\{[A-Z][A-Z0-9_]*\}/g;
const tokens = (v) => [...new Set(JSON.stringify(v ?? null).match(TOKEN) ?? [])].sort();

/** {TOKEN}s present in an English unit but absent from its translation. */
function tokenGaps(family, src, overlay) {
  const en = sourceUnits(family, src, overlay);
  const id = overlayUnits(family, overlay);
  const gaps = [];
  for (const [k, v] of en) for (const t of tokens(v)) if (!tokens(id.get(k)).includes(t)) gaps.push(`${k} ${t}`);
  return gaps;
}

/** Everything that makes an overlay unshippable, as one list of messages. */
function defects(family, src, overlay) {
  const exempt = overlay._untranslated ?? [];
  const missingRaw = missingUnits(family, src, { ...overlay, _untranslated: [] });
  return [
    ...staleFields(src, overlay, family).map((k) => `stale ${k}`),
    ...orphanUnits(family, src, overlay).map((k) => `orphan ${k}`),
    ...missingUnits(family, src, overlay).map((k) => `missing ${k}`),
    ...exempt.filter((k) => !missingRaw.includes(k)).map((k) => `_untranslated lists ${k}, which is translated or not an English unit`),
    ...tokenGaps(family, src, overlay).map((k) => `token ${k}`),
  ];
}

// Every overlay in every family is checked; the REQUIRED ones must exist.
const seen = new Map();
for (const { family, name, file } of i18nFiles(root)) {
  const src = JSON.parse(readFileSync(file, "utf8"));
  for (const [locale, overlay] of Object.entries(src.i18n ?? {})) {
    if (locale === "id") seen.set(`${family}:${stem(name)}`, true);
    assert.deepEqual(defects(family, src, overlay), [], `${name} i18n.${locale}: re-translate the listed units (or remove orphans), check them, then node scripts/stamp-i18n-hash.mjs`);
  }
}
for (const [family, stems] of Object.entries(REQUIRED)) {
  for (const s of stems) assert.ok(seen.has(`${family}:${s}`), `${family} ${s} has no i18n.id overlay`);
}

const read = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const ijen = read("1-knowledge-and-evidence-core/destination-knowledge/ijen-crater.content.json");
const guide = read("1-knowledge-and-evidence-core/travel-guide/ijen-health-screening.source.json");
const bali = read("1-knowledge-and-evidence-core/tours/from-bali.source.json");
const stamp = (family, src, overlay) => ({ ...overlay, _sourceHash: expectedSourceHash(src, overlay, family) });

// Fails on a defect: an English edit after stamping is caught, per block (destination, Wave 2 format).
{
  const overlay = ijen.i18n.id;
  const edited = { ...ijen, answerFirst: `${ijen.answerFirst} Changed.`, answerBlocks: ijen.answerBlocks.map((b, i) => (i === 0 ? { ...b, answer: `${b.answer} Changed.` } : b)) };
  assert.deepEqual(staleFields(edited, overlay), ["answerFirst", `answerBlocks#${ijen.answerBlocks[0].id}`]);
  const { _sourceHash, ...unstamped } = overlay;
  assert.ok(staleFields(ijen, unstamped).length > 0, "an overlay without hashes is stale");
}

// Destination: deleting an overlay block leaves its English block untranslated (the Tumpak entrance-fees case).
{
  const overlay = stamp("destination", ijen, ijen.i18n.id);
  const dropped = { ...overlay, answerBlocks: overlay.answerBlocks.slice(1) };
  assert.deepEqual(missingUnits("destination", ijen, dropped), [`answerBlocks#${overlay.answerBlocks[0].id}`]);
  assert.deepEqual(missingUnits("destination", ijen, { ...dropped, _untranslated: [`answerBlocks#${overlay.answerBlocks[0].id}`] }), [], "_untranslated exempts a key");
  const extra = { ...overlay, answerBlocks: [...overlay.answerBlocks, { id: "no-such-block", question: "x", answer: "x" }] };
  assert.deepEqual(orphanUnits("destination", ijen, extra), ["answerBlocks#no-such-block"]);
}

// Guide fixture: a section body edit flags that section; a FAQ reorder flags by index.
{
  const sections = guide.content.payload.sections;
  const items = guide.faq.payload.items;
  const overlay = stamp("guide", guide, {
    meta: { title: "t", description: "d", answerFirst: "a" },
    sections: sections.map((s) => ({ id: s.id, title: "t", body_md: "b", ...(s.gallery ? { captions: s.gallery.items.map(() => "c") } : {}) })),
    faq: items.map(() => ({ question: "q", answer: "a" })),
  });
  assert.deepEqual(defects("guide", guide, overlay), [], "a complete, freshly stamped guide overlay is clean");
  const id = sections[0].id;
  const bodyEdit = { ...guide, content: { ...guide.content, payload: { ...guide.content.payload, sections: sections.map((s, i) => (i === 0 ? { ...s, body_md: `${s.body_md} Changed.` } : s)) } } };
  assert.deepEqual(staleFields(bodyEdit, overlay, "guide"), [`sections#${id}`]);
  const reordered = { ...guide, faq: { ...guide.faq, payload: { ...guide.faq.payload, items: [items[1], items[0], ...items.slice(2)] } } };
  assert.deepEqual(staleFields(reordered, overlay, "guide"), ["faq#0", "faq#1"]);
  const gallery = sections.find((s) => s.gallery);
  const captionEdit = { ...guide, content: { ...guide.content, payload: { ...guide.content.payload, sections: sections.map((s) => (s === gallery ? { ...s, gallery: { ...s.gallery, items: s.gallery.items.map((it, i) => (i === 0 ? { ...it, caption: `${it.caption} Changed.` } : it)) } } : s)) } } };
  assert.deepEqual(staleFields(captionEdit, overlay, "guide"), [`sections#${gallery.id}`], "a gallery caption edit flags its section");
  const partial = { ...overlay, sections: overlay.sections.slice(1), faq: [] };
  assert.deepEqual(missingUnits("guide", guide, partial), [`sections#${id}`, ...items.map((_, i) => `faq#${i}`)]);
}

// Hub fixture: an inclusions edit flags the whole list; a dropped {PACKAGE_COUNT_BALI} is a token gap.
{
  const pc = bali.content.payload.pageContent;
  const overlay = stamp("hub", bali, {
    meta: { title: "t", description: "d", answerFirst: bali.meta.answerFirst.replace(/[^{}A-Z_ ]/g, "") },
    seo: { title: "s" },
    lede: ["l"],
    pageContent: Object.fromEntries(Object.keys(pc).map((k) => [k, `x ${tokens(pc[k]).join(" ")}`])),
  });
  assert.ok(bali.meta.answerFirst.includes("{PACKAGE_COUNT_BALI}"), "fixture premise: the EN hub answerFirst carries the token");
  assert.deepEqual(defects("hub", bali, overlay), [], "a complete hub overlay keeping its tokens is clean");
  const edited = { ...bali, content: { ...bali.content, payload: { ...bali.content.payload, pageContent: { ...pc, inclusions: [...pc.inclusions, { label: "New", detail: "New" }] } } } };
  assert.deepEqual(staleFields(edited, overlay, "hub"), ["pageContent.inclusions"]);
  const lost = { ...overlay, meta: { ...overlay.meta, answerFirst: "tanpa token" } };
  assert.deepEqual(tokenGaps("hub", bali, lost), ["meta.answerFirst {PACKAGE_COUNT_BALI}"]);
  assert.deepEqual(missingUnits("hub", bali, { ...overlay, pageContent: {} }), Object.keys(pc).map((k) => `pageContent.${k}`));
}

// Stamper round trip: a multi-line (re-serialised) `_sourceHash` plus a duplicate one-line copy become one
// compact line; nothing else in the file changes, and a stale one-line stamp is replaced in place.
{
  const doc = { schema_version: "1", text: "brace { inside } a \"string\"", i18n: { id: { _sourceHash: { name: "old", answerBlocks: { a: "old" } }, name: "Nama", answerBlocks: [{ id: "a", question: "q" }] } } };
  const multi = JSON.stringify(doc, null, 2).replace('"id": {\n', '"id": {\n      "_sourceHash": {"name":"dup"},\n');
  assert.equal((multi.match(/"_sourceHash"/g) ?? []).length, 2, "fixture premise: two members, one multi-line");
  const hash = { name: "abc123abc123", answerBlocks: { a: "def456def456" } };
  const out = rewriteSourceHash(multi, "id", hash);
  assert.equal((out.match(/"_sourceHash"/g) ?? []).length, 1);
  assert.match(out, /^ {6}"_sourceHash": \{"name":"abc123abc123","answerBlocks":\{"a":"def456def456"\}\},$/m);
  const parsed = JSON.parse(out);
  assert.deepEqual(parsed.i18n.id._sourceHash, hash);
  const { _sourceHash, ...rest } = parsed.i18n.id;
  const { _sourceHash: _old, ...restIn } = doc.i18n.id;
  assert.deepEqual({ ...parsed, i18n: { id: rest } }, { ...doc, i18n: { id: restIn } });
  assert.equal(rewriteSourceHash(out, "id", hash), out, "re-stamping the same hash is a no-op");

  const last = '{\n  "i18n": {\n    "id": {\n      "name": "N",\n      "_sourceHash": {\n        "name": "x"\n      }\n    }\n  }\n}\n';
  const out2 = rewriteSourceHash(last, "id", { name: "y" });
  assert.deepEqual(JSON.parse(out2), { i18n: { id: { _sourceHash: { name: "y" }, name: "N" } } }, "a last-member hash is removed without leaving a dangling comma");
  assert.throws(() => rewriteSourceHash('{"i18n": {"id": {}}}', "id", {}), /cannot find/, "an inline overlay is refused, not guessed");

  // Through the filesystem: a written stamp reads back parseable with the expected hash.
  const dir = mkdtempSync(path.join(tmpdir(), "i18n-stamp-"));
  try {
    const f = path.join(dir, "x.json");
    writeFileSync(f, multi);
    writeFileSync(f, rewriteSourceHash(readFileSync(f, "utf8"), "id", hash));
    assert.deepEqual(JSON.parse(readFileSync(f, "utf8")).i18n.id._sourceHash, hash);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

console.log("i18n-source-hash.test.mjs: all assertions passed");
