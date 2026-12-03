// Locale staleness guard (master plan Wave 2, G7; generalised Wave 4). `i18n.<locale>._sourceHash` records
// a short hash of each English unit a translation was made from. When the English text changes, the hash
// no longer matches and scripts/test/i18n-source-hash.test.mjs fails, so a stale Indonesian text cannot
// ship: re-translate the unit, then run `node scripts/stamp-i18n-hash.mjs` to record the new source.
//
// Three families share one list (I18N_FAMILIES), read by the stamper and the test:
//   destination  destination-knowledge/*.content.json   nested hash {<field>, answerBlocks:{<id>}} (Wave 2 format, unchanged)
//   guide        travel-guide/*.source.json             flat hash {meta.<k>, seo.title, sections#<id>, faq#<i>}
//   hub          tours/from-{bali,surabaya}.source.json flat hash {meta.<k>, seo.title, lede, pageContent.<k>}
// missingUnits() is the coverage side: an English unit with no translation is reported even though no hash
// can be stale for it (how Tumpak `entrance-fees` slipped through). `overlay._untranslated` exempts keys.
import { createHash } from "node:crypto";
import { readdirSync } from "node:fs";
import path from "node:path";

const FIELDS = ["name", "answerFirst", "meta_title_override", "meta_description_override", "health_certificate_coordination"];
const h = (v) => createHash("sha256").update(JSON.stringify(v ?? null)).digest("hex").slice(0, 12);

const KC = "1-knowledge-and-evidence-core";
export const I18N_FAMILIES = [
  { family: "destination", dir: `${KC}/destination-knowledge`, suffix: ".content.json" },
  { family: "guide", dir: `${KC}/travel-guide`, suffix: ".source.json" },
  { family: "hub", dir: `${KC}/tours`, suffix: ".source.json", only: ["from-bali.source.json", "from-surabaya.source.json"] },
];

/** Every file of every family, sorted: [{ family, name, file }]. */
export function i18nFiles(root) {
  const out = [];
  for (const fam of I18N_FAMILIES) {
    const names = readdirSync(path.join(root, fam.dir)).filter((n) => n.endsWith(fam.suffix) && (!fam.only || fam.only.includes(n))).sort();
    for (const name of names) out.push({ family: fam.family, name, file: path.join(root, fam.dir, name) });
  }
  return out;
}

const blockText = (b) => (b ? { question: b.question, answer: b.answer, body_md: b.body_md ?? null } : undefined);
const sectionText = (s) => (s ? { title: s.title, body_md: s.body_md, captions: s.gallery?.items?.map((i) => i.caption) ?? null } : undefined);
const faqText = (q) => (q ? { question: q.question, answer: q.answer } : undefined);
const guideSections = (src) => src.content?.payload?.sections ?? [];
const guideFaq = (src) => src.faq?.payload?.items ?? [];
const hubPayload = (src) => src.content?.payload ?? {};

/**
 * The English value of each unit the overlay translates: Map<key, value>. A unit whose English counterpart
 * is gone maps to undefined (hashed as null; see orphanUnits).
 */
export function sourceUnits(family, src, overlay) {
  const out = new Map();
  if (family === "destination") {
    for (const f of FIELDS) if (overlay[f] !== undefined) out.set(f, src[f]);
    if (Array.isArray(overlay.answerBlocks)) {
      const en = new Map((src.answerBlocks ?? []).map((b) => [b.id, b]));
      for (const b of overlay.answerBlocks) out.set(`answerBlocks#${b.id}`, blockText(en.get(b.id)));
    }
    return out;
  }
  for (const k of Object.keys(overlay.meta ?? {})) out.set(`meta.${k}`, src.meta?.[k]);
  if (overlay.seo?.title !== undefined) out.set("seo.title", src.seo?.title);
  if (family === "guide") {
    const en = new Map(guideSections(src).map((s) => [s.id, s]));
    for (const s of overlay.sections ?? []) out.set(`sections#${s.id}`, sectionText(en.get(s.id)));
    (overlay.faq ?? []).forEach((_, i) => out.set(`faq#${i}`, faqText(guideFaq(src)[i])));
    return out;
  }
  if (family === "hub") {
    if (overlay.lede !== undefined) out.set("lede", hubPayload(src).lede);
    for (const k of Object.keys(overlay.pageContent ?? {})) out.set(`pageContent.${k}`, hubPayload(src).pageContent?.[k]);
    return out;
  }
  throw new Error(`unknown i18n family: ${family}`);
}

/** The translated value of each unit, same keys as sourceUnits (for token parity and wording checks). */
export function overlayUnits(family, overlay) {
  const out = new Map();
  if (family === "destination") {
    for (const f of FIELDS) if (overlay[f] !== undefined) out.set(f, overlay[f]);
    for (const b of overlay.answerBlocks ?? []) out.set(`answerBlocks#${b.id}`, blockText(b));
    return out;
  }
  for (const [k, v] of Object.entries(overlay.meta ?? {})) out.set(`meta.${k}`, v);
  if (overlay.seo?.title !== undefined) out.set("seo.title", overlay.seo.title);
  if (family === "guide") {
    for (const s of overlay.sections ?? []) out.set(`sections#${s.id}`, { title: s.title, body_md: s.body_md, captions: s.captions ?? null });
    (overlay.faq ?? []).forEach((q, i) => out.set(`faq#${i}`, faqText(q)));
    return out;
  }
  if (family === "hub") {
    if (overlay.lede !== undefined) out.set("lede", overlay.lede);
    for (const [k, v] of Object.entries(overlay.pageContent ?? {})) out.set(`pageContent.${k}`, v);
    return out;
  }
  throw new Error(`unknown i18n family: ${family}`);
}

/** The hashes the overlay should carry. Destination keeps the Wave 2 nested shape; guide and hub are flat. */
export function expectedSourceHash(src, overlay, family = "destination") {
  const units = sourceUnits(family, src, overlay);
  if (family !== "destination") return Object.fromEntries([...units].map(([k, v]) => [k, h(v)]));
  const out = {};
  for (const f of FIELDS) if (units.has(f)) out[f] = h(units.get(f));
  if (Array.isArray(overlay.answerBlocks)) {
    out.answerBlocks = Object.fromEntries(overlay.answerBlocks.map((b) => [b.id, h(units.get(`answerBlocks#${b.id}`))]));
  }
  return out;
}

const flatHave = (family, have) =>
  family === "destination"
    ? { ...Object.fromEntries(Object.entries(have).filter(([k]) => k !== "answerBlocks")), ...Object.fromEntries(Object.entries(have.answerBlocks ?? {}).map(([id, v]) => [`answerBlocks#${id}`, v])) }
    : have;

/** Units whose English source changed since the translation (or that carry no hash at all). */
export function staleFields(src, overlay, family = "destination") {
  const want = expectedSourceHash(src, overlay, family);
  const have = flatHave(family, overlay._sourceHash ?? {});
  return Object.entries(flatHave(family, want)).filter(([k, v]) => v !== have[k]).map(([k]) => k);
}

/** Translated units whose English counterpart no longer exists: remove them, stamping cannot fix this. */
export function orphanUnits(family, src, overlay) {
  return [...sourceUnits(family, src, overlay)].filter(([, v]) => v === undefined).map(([k]) => k);
}

/** English units the overlay does not translate (coverage), minus `overlay._untranslated`. */
export function missingUnits(family, src, overlay) {
  const have = new Set(sourceUnits(family, src, overlay).keys());
  const want = [];
  if (family === "destination") {
    for (const b of src.answerBlocks ?? []) want.push(`answerBlocks#${b.id}`);
  } else {
    for (const k of ["title", "description", "answerFirst"]) if (src.meta?.[k] !== undefined) want.push(`meta.${k}`);
    if (family === "guide") {
      for (const s of guideSections(src)) want.push(`sections#${s.id}`);
      guideFaq(src).forEach((_, i) => want.push(`faq#${i}`));
    } else if (family === "hub") {
      if (hubPayload(src).lede !== undefined) want.push("lede");
      for (const k of Object.keys(hubPayload(src).pageContent ?? {})) want.push(`pageContent.${k}`);
    } else throw new Error(`unknown i18n family: ${family}`);
  }
  const exempt = new Set(overlay._untranslated ?? []);
  return want.filter((k) => !have.has(k) && !exempt.has(k));
}
