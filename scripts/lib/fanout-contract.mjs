// Fan-out coverage contract (strategy delta 2026-12-03, W2; PRIORITIES G6 and lever L3).
//
// An answer block is what a reader sees (question heading + 40-100 word answer + body). This module puts the
// machine contract around it, so a sub-question can be proven covered instead of assumed:
//   fanoutTags[]      retrieval synonyms for the passage (lowercase search phrases, not a keyword dump)
//   scope.answers[]   canonical theme keys from fanout-coverage.json that this block answers
//   scope.notHere[]   sub-questions answered on ANOTHER page, plus the link the block already carries
//   facts[]           the numbers/identifiers the answer states, tied to their source:
//                       destination.<slug>.<path>  equals that field in the pillar source
//                       <claim id>                  one of the block claimRefs, and the value appears in the text
//
// Pure functions, no I/O: scripts/check-schema-parity.mjs (gate G6) and the seeded-defect test import the same
// code. Rendered is judged on the built FAQPage of the pillar, so a block the builder drops cannot count.

export const G6_PILLARS = ["ijen-crater", "mount-bromo", "tumpak-sewu-waterfall"];
export const THEME_KEY_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TAG_RE = /^[a-z0-9][a-z0-9 .]*$/;
const MAX_TAGS = 8;
const MAX_FACTS = 6;

const text = (v) => (typeof v === "string" ? v.trim() : "");
const isScalar = (v) => (typeof v === "string" && v.trim() !== "") || (typeof v === "number" && Number.isFinite(v));
const usableBlock = (b) => Boolean(text(b?.id) && text(b?.question) && text(b?.answer));
const same = (a, b) => (typeof a === "number" || typeof b === "number" ? Number(a) === Number(b) : String(a) === String(b));

/** Resolve "a.b.c" inside a parsed JSON object; undefined when a segment is missing. */
export function valueAtPath(node, dotted) {
  let cur = node;
  for (const key of String(dotted).split(".")) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = cur[key];
  }
  return cur;
}

/** Block-level rules, applied wherever the fan-out fields appear (mapped cell or not). */
export function blockFailures({ slug, doc, block, themes, routes, ownRoute }) {
  const out = [];
  const where = slug + "#" + (block?.id ?? "?");
  const themeKeys = new Set((themes ?? []).map((t) => t?.key));
  const tags = block?.fanoutTags;

  if (tags !== undefined) {
    if (!Array.isArray(tags) || !tags.length) out.push(where + ": fanoutTags must be a non-empty list");
    else {
      if (tags.length > MAX_TAGS) out.push(where + ": " + tags.length + " fanoutTags, at most " + MAX_TAGS + " are useful");
      if (new Set(tags).size !== tags.length) out.push(where + ": duplicate fanoutTags");
      for (const tag of tags) {
        if (typeof tag !== "string" || !TAG_RE.test(tag) || tag.length > 60) out.push(where + ": fanoutTag " + JSON.stringify(tag) + " is not a lowercase search phrase");
      }
    }
  }

  const scope = block?.scope;
  if (scope !== undefined) {
    if (!scope || typeof scope !== "object") out.push(where + ": scope must be an object");
    else {
      const answers = scope.answers;
      if (!Array.isArray(answers) || !answers.length) out.push(where + ": scope.answers must name the themes the block answers");
      else {
        if (new Set(answers).size !== answers.length) out.push(where + ": duplicate scope.answers");
        for (const key of answers) if (!themeKeys.has(key)) out.push(where + ": scope.answers " + JSON.stringify(key) + " is not a theme in fanout-coverage.json");
      }
      if (tags === undefined) out.push(where + ": scope.answers without fanoutTags (a theme with no retrieval synonyms)");
      const notHere = scope.notHere;
      if (notHere !== undefined) {
        if (!Array.isArray(notHere)) out.push(where + ": scope.notHere must be a list");
        else {
          const topics = new Set();
          for (const entry of notHere) {
            const topic = text(entry?.topic);
            const home = text(entry?.home);
            if (!topic) out.push(where + ": notHere entry has no topic");
            else if (topics.has(topic)) out.push(where + ": duplicate notHere topic " + JSON.stringify(topic));
            topics.add(topic);
            if (!home.startsWith("/")) out.push(where + ": notHere home " + JSON.stringify(home) + " is not a site path");
            else if (!routes.has(home)) out.push(where + ": notHere home " + JSON.stringify(home) + " is not a route");
            else if (home === ownRoute) out.push(where + ": notHere points at its own page");
            else {
              const body = (block.answer ?? "") + " " + (block.body_md ?? "");
              if (!body.includes("](" + home + ")")) out.push(where + ": notHere home " + JSON.stringify(home) + " is not linked from the block");
            }
          }
        }
      }
    }
  }

  const facts = block?.facts;
  if (facts !== undefined) {
    if (!Array.isArray(facts) || !facts.length) out.push(where + ": facts must be a non-empty list when present");
    else {
      if (facts.length > MAX_FACTS) out.push(where + ": " + facts.length + " facts, at most " + MAX_FACTS + " per block");
      const refs = new Set();
      for (const fact of facts) {
        const ref = text(fact?.claimRef);
        if (!ref) { out.push(where + ": fact has no claimRef"); continue; }
        if (refs.has(ref)) out.push(where + ": duplicate fact claimRef " + JSON.stringify(ref));
        refs.add(ref);
        if (!isScalar(fact.value)) { out.push(where + ": fact " + JSON.stringify(ref) + " needs a string or number value"); continue; }
        if (ref.startsWith("destination.")) {
          const rest = ref.slice("destination.".length);
          const dot = rest.indexOf(".");
          const targetSlug = dot > 0 ? rest.slice(0, dot) : "";
          const path = dot > 0 ? rest.slice(dot + 1) : "";
          if (targetSlug !== slug) out.push(where + ": fact " + JSON.stringify(ref) + " points at another pillar");
          else if (!path) out.push(where + ": fact " + JSON.stringify(ref) + " names no field");
          else {
            const actual = valueAtPath(doc, path);
            if (actual === undefined) out.push(where + ": fact " + JSON.stringify(ref) + " resolves to nothing in the pillar source");
            else if (!same(fact.value, actual)) out.push(where + ": fact " + JSON.stringify(ref) + " is " + JSON.stringify(fact.value) + " but the source says " + JSON.stringify(actual));
          }
        } else if (!(block.claimRefs ?? []).includes(ref)) {
          out.push(where + ": fact " + JSON.stringify(ref) + " is not one of the block claimRefs");
        } else {
          const body = (block.answer ?? "") + " " + (block.body_md ?? "");
          if (!body.includes(String(fact.value))) out.push(where + ": fact " + JSON.stringify(ref) + " value " + JSON.stringify(fact.value) + " is not stated in the block text");
        }
      }
    }
  }
  return out;
}

/**
 * The whole gate. destinations: [{ slug, doc }]. routes: Set of routes in route-output-index.json.
 * faqQuestions: { slug: [question, ...] } from the built FAQPage of each pillar.
 * Returns { failures, covered, total } so the CLI can print 24/24 rather than just ok.
 */
export function validateFanout({ contract, destinations, routes, faqQuestions, requiredPillars = G6_PILLARS }) {
  const failures = [];
  const themes = Array.isArray(contract?.themes) ? contract.themes : [];
  const bySlug = new Map((destinations ?? []).map((d) => [d.slug, d.doc]));
  const themeKeys = new Set();

  if (!text(contract?.schema_version)) failures.push("fanout-coverage.json has no schema_version");
  if (!themes.length) failures.push("fanout-coverage.json declares no themes");
  for (const theme of themes) {
    const key = text(theme?.key);
    if (!THEME_KEY_RE.test(key)) failures.push("theme key " + JSON.stringify(theme?.key) + " is not a lowercase-dashed key");
    else if (themeKeys.has(key)) failures.push("duplicate theme key " + key);
    themeKeys.add(key);
    if (!text(theme?.label)) failures.push("theme " + key + " has no label");
    if (!text(theme?.question)) failures.push("theme " + key + " has no sub-question to cover");
  }

  const pillars = Array.isArray(contract?.pillars) ? contract.pillars : [];
  const declared = new Set();
  let covered = 0;
  let total = 0;

  for (const pillar of pillars) {
    const slug = text(pillar?.slug);
    const route = text(pillar?.route);
    const doc = bySlug.get(slug);
    declared.add(slug);
    if (!slug) { failures.push("fanout-coverage.json has a pillar without a slug"); continue; }
    if (!doc) { failures.push(slug + ": no destination source for a declared fan-out pillar"); continue; }
    if (route !== "/destinations/" + slug) failures.push(slug + ": route must be /destinations/" + slug);
    else if (!routes.has(route)) failures.push(slug + ": route " + route + " is not in route-output-index.json");
    const cells = pillar?.cells;
    if (!cells || typeof cells !== "object") { failures.push(slug + ": no cells object"); continue; }
    for (const key of Object.keys(cells)) if (!themeKeys.has(key)) failures.push(slug + ": cell " + key + " is not a declared theme");
    const blocks = Array.isArray(doc.answerBlocks) ? doc.answerBlocks : [];
    const questions = faqQuestions?.[slug];
    if (!Array.isArray(questions) || !questions.length) failures.push(slug + ": no built FAQPage, so no block can be shown as rendered");

    for (const theme of themes) {
      const key = theme.key;
      const cell = cells[key];
      total += 1;
      if (!cell || typeof cell !== "object") { failures.push(slug + ": theme " + key + " has no cell (cover it or mark notApplicable with a reason)"); continue; }
      const ids = cell.blocks;
      const na = text(cell.notApplicable);
      if (ids !== undefined && na) { failures.push(slug + ": theme " + key + " is both covered and notApplicable"); continue; }
      if (na) { continue; }
      if (!Array.isArray(ids) || !ids.length) { failures.push(slug + ": theme " + key + " has neither blocks nor a notApplicable reason"); continue; }
      let cellOk = true;
      for (const id of ids) {
        const block = blocks.find((b) => b?.id === id);
        if (!block) { failures.push(slug + ": theme " + key + " names block " + JSON.stringify(id) + " that does not exist"); cellOk = false; continue; }
        if (!usableBlock(block)) { failures.push(slug + "#" + id + ": not renderable (id, question and answer must all be present)"); cellOk = false; continue; }
        const answers = block.scope?.answers;
        if (!Array.isArray(answers) || !answers.includes(key)) { failures.push(slug + "#" + id + ": scope.answers does not include " + key); cellOk = false; }
        if (!Array.isArray(block.fanoutTags) || !block.fanoutTags.length) { failures.push(slug + "#" + id + ": no fanoutTags"); cellOk = false; }
        if (Array.isArray(questions) && !questions.includes(block.question)) { failures.push(slug + "#" + id + ": question is not in the built FAQPage (the builder drops the block)"); cellOk = false; }
      }
      if (cellOk) covered += 1;
    }
  }

  for (const slug of requiredPillars) if (!declared.has(slug)) failures.push("fanout-coverage.json does not cover " + slug);
  for (const theme of themes) {
    const declaredAnywhere = pillars.some((p) => {
      const cell = p?.cells?.[theme.key];
      if (!cell || typeof cell !== "object") return false;
      const ids = cell.blocks;
      return (Array.isArray(ids) && ids.length > 0) || Boolean(text(cell.notApplicable));
    });
    if (!declaredAnywhere) failures.push("theme " + theme.key + " is never covered or marked notApplicable by any pillar");
  }

  for (const [slug, doc] of bySlug) {
    const blocks = Array.isArray(doc?.answerBlocks) ? doc.answerBlocks : [];
    for (const block of blocks) failures.push(...blockFailures({ slug, doc, block, themes, routes, ownRoute: "/destinations/" + slug }));
  }

  return { failures, covered, total };
}
