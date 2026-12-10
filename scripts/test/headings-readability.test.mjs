// Headings, 2026-12-10: every CMS page carries one plain-text H1 (`page.h1`, scripts/lib/page-h1.mjs), unique across
// routes; /travel-guide never takes the word "Rulebook" (that term belongs to /policy); and no H1, description,
// answer-first or section title uses marketing fluff, an unproven uniqueness claim, or a vague section title that
// says nothing on its own ("The route", "Related Destination"). Proven with injected defects, then run on the outputs.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolvePageH1 } from "../lib/page-h1.mjs";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const OUT = "5-experience-engine/public-website/pages";
const readJson = (rel) => JSON.parse(readFileSync(`${ROOT}${rel}`, "utf8"));

export const FLUFF = [
  "breathtaking", "unforgettable", "world-class", "magical", "hidden gem", "once-in-a-lifetime", "bucket-list",
  "unrivaled", "unrivalled", "second to none", "best tour operator in java", "seamless experience", "mind-blowing",
];
export const UNIQUENESS = /\bno other (east java )?(volcano )?(tour )?operator\b|\bthe only (licensed )?operator\b/i;
export const VAGUE_TITLES = new Set(["the route", "when not to go", "related destination", "related destinations", "viewpoints", "the night sequence"]);

/** Problems in one website output. */
export function pageDefects(out) {
  const p = out.page ?? {};
  const where = out.route;
  const bad = [];
  if (!p.h1 || !p.h1.trim()) bad.push(`${where}: no page.h1`);
  else if (p.h1.length > 90) bad.push(`${where}: h1 is ${p.h1.length} chars`);
  if (where?.startsWith("/travel-guide") && /rulebook/i.test(p.h1 ?? "")) bad.push(`${where}: "Rulebook" belongs to /policy`);
  const texts = [p.h1, out.seo?.description, p.answerFirst];
  for (const s of p.content?.payload?.sections ?? []) if (typeof s.title === "string") texts.push(s.title);
  for (const t of texts.filter(Boolean)) {
    const low = t.toLowerCase();
    for (const w of FLUFF) if (low.includes(w)) bad.push(`${where}: "${w}" in "${t.slice(0, 60)}"`);
    if (UNIQUENESS.test(t)) bad.push(`${where}: uniqueness claim in "${t.slice(0, 60)}"`);
  }
  for (const s of p.content?.payload?.sections ?? []) {
    if (VAGUE_TITLES.has(String(s.title ?? "").trim().toLowerCase())) bad.push(`${where}: vague section title "${s.title}"`);
  }
  return bad;
}

/** H1s printed by more than one route. */
export function duplicateH1s(outputs) {
  const byH1 = new Map();
  for (const o of outputs) {
    const k = (o.page?.h1 ?? "").trim().toLowerCase();
    if (k) byH1.set(k, [...(byH1.get(k) ?? []), o.route]);
  }
  return [...byH1].filter(([, routes]) => routes.length > 1).map(([h, routes]) => `${h}: ${routes.join(", ")}`);
}

// Injected defects, and the resolver's field order.
{
  const page = (route, h1, extra = {}) => ({ route, seo: { description: "d" }, page: { h1, content: { payload: {} }, ...extra } });
  assert.deepEqual(pageDefects(page("/travel-guide", "East Java Field Guide")), []);
  assert.equal(pageDefects(page("/travel-guide", "The rulebook before you book.")).length, 1);
  assert.equal(pageDefects(page("/x", "")).length, 1);
  assert.equal(pageDefects(page("/x", "A breathtaking crater")).length, 1);
  assert.equal(pageDefects(page("/x", "Ok", { answerFirst: "No other East Java operator is led by police." })).length, 1);
  assert.equal(pageDefects(page("/x", "Ok", { content: { payload: { sections: [{ title: "The route" }] } } })).length, 1);
  assert.deepEqual(duplicateH1s([page("/a", "Same"), page("/b", "same")]), ["same: /a, /b"]);

  const src = (payload, title = "Meta title") => ({ meta: { title }, content: { payload } });
  assert.equal(resolvePageH1(src({})), "Meta title");
  assert.equal(resolvePageH1(src({ hero: { heading: "Guide H1" } })), "Guide H1");
  assert.equal(resolvePageH1(src({ pageContent: { hero: { h1: { lead: "Legal", emphasis: "identity." } } } })), "Legal identity.");
  assert.equal(resolvePageH1(src({ pageContent: { heroHeading: { prefix: "Booking ", emphasis: "Rulebook", suffix: " & Legal Policies" } } })), "Booking Rulebook & Legal Policies");
  assert.equal(resolvePageH1(src({ h1: "Market H1" })), "Market H1");
}

// Rendered CMS outputs (crew profiles and the five pillars are outside this folder's H1 rule: a crew H1 is a name).
{
  const outputs = readdirSync(`${ROOT}${OUT}`)
    .filter((f) => f.endsWith(".website-output.json"))
    .map((f) => readJson(`${OUT}/${f}`));
  assert.ok(outputs.length >= 45, `expected the CMS website outputs, found ${outputs.length}`);
  const defects = outputs.flatMap(pageDefects);
  assert.deepEqual(defects, []);
  assert.deepEqual(duplicateH1s(outputs), [], "two routes print the same H1");
  const policy = outputs.find((o) => o.route === "/policy");
  assert.match(policy.page.h1, /Rulebook/, "/policy keeps the term Rulebook");
  assert.match(outputs.find((o) => o.route === "/why-jvto/reviews").page.h1, /Google Maps/, "the reviews H1 names Google Maps");
}

console.log("headings-readability.test.mjs: all assertions passed");
