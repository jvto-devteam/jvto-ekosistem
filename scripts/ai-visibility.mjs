#!/usr/bin/env node
/**
 * ai-visibility: is the evidence behind each of the 30 questions reachable on the page that should answer it?
 *
 *   node scripts/ai-visibility.mjs --live  [--base=https://...] [--out=state/ai-visibility/reach-live-<date>.json]
 *   node scripts/ai-visibility.mjs --git=<ref> [--out=...]     (ekosistem json-ld outputs at a commit; web-built routes are n/a)
 *
 * Reachability is mechanical (a needle is in the page's JSON-LD or not), so before/after runs are comparable. It does
 * not say what a search engine or an AI answer does with the page: that is measured separately (web-search and Search
 * Console baselines in state/ai-visibility/).
 */
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const BASE = (arg("base") ?? "https://javavolcano-touroperator.com").replace(/[/]+$/, "");
const ref = arg("git");
const prompts = JSON.parse(readFileSync("state/ai-visibility/prompts.json", "utf8")).prompts;
const inventory = JSON.parse(readFileSync("1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json", "utf8")).assets_inventory;
const hashOf = (slug) => String(inventory.find((a) => a.slug === slug)?.sha256 ?? "").toLowerCase();
const needleText = (needle) => (needle.startsWith("sha:") ? hashOf(needle.slice(4)) : needle.toLowerCase());

function jsonLdFromHtml(html) {
  const out = [];
  const re = /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(html))) out.push(m[1]);
  return out.join("\n").toLowerCase();
}

const routeFile = (route) => (route === "/" ? "home" : route.split("/").filter(Boolean).join("__"));

async function pageText(route) {
  if (ref) {
    try {
      const raw = execSync(`git show ${ref}:5-experience-engine/json-ld/pages/${routeFile(route)}.schema-output.json`, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28 });
      return JSON.stringify(JSON.parse(raw).json_ld).toLowerCase();
    } catch {
      return null;
    }
  }
  const res = await fetch(BASE + route, { redirect: "follow", signal: AbortSignal.timeout(30000) });
  return res.status === 200 ? jsonLdFromHtml(await res.text()) : null;
}

const cache = new Map();
const get = async (route) => (cache.has(route) ? cache.get(route) : (cache.set(route, await pageText(route)), cache.get(route)));

const rows = [];
for (const p of prompts) {
  const texts = await Promise.all(p.routes.map(get));
  const measurable = texts.filter((t) => t !== null);
  const foundNeedles = p.needles.filter((n) => measurable.some((t) => t.includes(needleText(n))));
  rows.push({ id: p.id, theme: p.theme, routesMeasured: measurable.length, routes: p.routes.length, needles: p.needles.length, found: foundNeedles.length, missing: p.needles.filter((n) => !foundNeedles.includes(n)), na: measurable.length === 0 });
}
const scored = rows.filter((r) => !r.na);
const summary = {
  mode: ref ? `git:${ref}` : `live:${BASE}`,
  measuredAt: new Date().toISOString(),
  promptsMeasured: scored.length,
  promptsNotMeasurable: rows.length - scored.length,
  needlesFound: scored.reduce((s, r) => s + r.found, 0),
  needlesTotal: scored.reduce((s, r) => s + r.needles, 0),
  promptsFullyAnswerable: scored.filter((r) => r.found === r.needles).length,
};
for (const r of rows) console.log(`${String(r.id).padStart(2)} ${r.theme.padEnd(12)} ${r.na ? "n/a" : `${r.found}/${r.needles}`}${r.missing.length ? `  missing: ${r.missing.join(", ")}` : ""}`);
console.log(JSON.stringify(summary));
const out = arg("out");
if (out) writeFileSync(out, `${JSON.stringify({ summary, rows }, null, 2)}\n`);
