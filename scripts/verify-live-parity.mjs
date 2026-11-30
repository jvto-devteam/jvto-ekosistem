// Post-deploy parity gate: every route the ekosistem publishes must show its own text on the live site.
//
// Ekosistem pushes only POST a revalidate to jvto-web; nothing checked that the new text reached the page,
// and the web's own audit looks the other way (ekosistem text missing from HTML, three route prefixes).
// This reads the rendered outputs of THIS repo and asks the live site for each page:
//   - CMS pages: each literal segment of page.answerFirst (split on {TOKENS}) appears in the page text.
//   - tour pages: the package name, every day title, and the "From IDR" price from the product contract.
// Pages are given a few retries because jvto-web regenerates a page on the first request after a revalidate.
//
//   node scripts/verify-live-parity.mjs [--base=https://javavolcano-touroperator.com] [--retries=3] [--delay=15]
//
// Exit 0 when every route passes or is listed (with a reason) in scripts/verify-live-parity.allow.json.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")));
const BASE = (args.base ?? "https://javavolcano-touroperator.com").replace(/[/]+$/, "");
const RETRIES = Number(args.retries ?? 3);
const DELAY_MS = Number(args.delay ?? 15) * 1000;

const ENTITIES = { "&amp;": "&", "&quot;": '"', "&#x27;": "'", "&#39;": "'", "&lt;": "<", "&gt;": ">", "&nbsp;": " " };
// Keep letters and digits only: quotes, dashes, markdown marks and spacing differ between source and HTML.
const squash = (s) =>
  String(s)
    .replace(/&(?:amp|quot|#x27|#39|lt|gt|nbsp);/g, (m) => ENTITIES[m])
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const visibleText = (html) =>
  squash(html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " "));

const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const allow = existsSync(path.join(root, "scripts/verify-live-parity.allow.json"))
  ? readJson("scripts/verify-live-parity.allow.json")
  : {};

// The homepage prints no answerFirst (decision homepage-answer-block-restored), so its parity check is the text
// the layout does print: the heading of every active section and every FAQ question, read from the source.
function homeExpectations() {
  const payload = readJson("1-knowledge-and-evidence-core/home/index.source.json").content.payload;
  const out = [];
  for (const { id, active } of payload.layout) {
    if (!active) continue;
    const heading = payload.sections.find((s) => s.id === id)?.heading;
    if (heading) out.push({ label: `heading ${id}`, needle: squash(heading) });
  }
  const faq = readJson("1-knowledge-and-evidence-core/home/index.source.json").faq.payload.items;
  faq.forEach((item, i) => out.push({ label: `faq question ${i + 1}`, needle: squash(item.question) }));
  return out;
}

function expectationsFor(entry) {
  if (entry.route === "/") return homeExpectations();
  const out = [];
  const outputPath = path.join(root, entry.websiteOutput ?? "");
  if (entry.websiteOutput && existsSync(outputPath)) {
    const answer = readJson(entry.websiteOutput).page?.answerFirst;
    if (typeof answer === "string") {
      for (const segment of answer.split(/\{[A-Z][A-Z_]*\}/)) {
        const s = squash(segment);
        if (s.length >= 25) out.push({ label: "answerFirst", needle: s });
      }
    }
  }
  return out;
}

function tourExpectations() {
  const dir = path.join(root, "2-product-and-commercial-core/tour-products");
  const map = new Map();
  for (const name of readdirSync(dir).filter((n) => n.endsWith(".product-contract.json"))) {
    const c = JSON.parse(readFileSync(path.join(dir, name), "utf8"));
    const list = [{ label: "package name", needle: squash(c.name) }];
    for (const day of c.itineraryDays ?? []) list.push({ label: `day ${day.day} title`, needle: squash(day.title) });
    // Owner instruction 2026-10-25: the page shows the 2-traveller tier per person, not low_price
    // (low_price stays in the schema AggregateOffer only). paxMax 0 = open-ended.
    const twoPax = (c.offers?.tiers ?? []).find((t) => 2 >= t.paxMin && (t.paxMax === 0 || 2 <= t.paxMax));
    if (twoPax?.pricePerPerson) list.push({ label: "from price (2 travelers)", needle: squash(String(twoPax.pricePerPerson).replace(/(\d)(?=(\d{3})+$)/g, "$1.")) });
    // Booking terms (data-exposure-registry: shown fields of the contract) must reach the page too.
    for (const req of c.travelerRequirements ?? []) list.push({ label: "traveler requirement", needle: squash(req) });
    if (c.operationalComplexityNote) list.push({ label: "route coordination note", needle: squash(c.operationalComplexityNote) });
    if (c.health_requirements?.requirement_summary) list.push({ label: "health requirement", needle: squash(c.health_requirements.requirement_summary) });
    const pickup = c.pickup_coverage;
    if (pickup?.supported_pickup_cities?.length) list.push({ label: "pickup cities", needle: squash(pickup.supported_pickup_cities.join(", ")) });
    if (pickup?.min_lead_time_hours) list.push({ label: "lead time", needle: squash(`${pickup.min_lead_time_hours} hours before departure`) });
    map.set(`/${c.slug}`, list);
  }
  return map;
}

// Destination pages must print the practical and safety facts the destination record stores.
function destinationExpectations() {
  const dir = path.join(root, "1-knowledge-and-evidence-core/destination-knowledge");
  const map = new Map();
  for (const name of readdirSync(dir).filter((n) => n.endsWith(".content.json"))) {
    const d = JSON.parse(readFileSync(path.join(dir, name), "utf8"));
    const list = [];
    for (const r of d.risk_factors ?? []) {
      list.push({ label: `risk ${r.type}`, needle: squash(r.description) });
      if (r.mitigation) list.push({ label: `mitigation ${r.type}`, needle: squash(r.mitigation) });
    }
    if (d.weather_by_season) list.push({ label: "weather by season", needle: squash(d.weather_by_season) });
    if (d.rainfall_intensity) list.push({ label: "rainfall", needle: squash(d.rainfall_intensity) });
    if (d.local_tribes?.length) list.push({ label: "local communities", needle: squash(d.local_tribes.join(", ")) });
    // Master plan Wave 2: the answer-first text and every answer-block question, on the English pillar and,
    // where an Indonesian overlay exists, on /id/destinations/<slug>.
    if (d.answerFirst) list.push({ label: "answerFirst", needle: squash(d.answerFirst) });
    for (const b of d.answerBlocks ?? []) if (b.question) list.push({ label: `block ${b.id}`, needle: squash(b.question) });
    if (list.length) map.set(`/destinations/${d.slug}`, list);
    const id = d.i18n?.id;
    if (id) {
      const idList = [];
      if (id.answerFirst) idList.push({ label: "id answerFirst", needle: squash(id.answerFirst) });
      for (const b of id.answerBlocks ?? []) if (b.question) idList.push({ label: `id block ${b.id}`, needle: squash(b.question) });
      if (idList.length) map.set(`/id/destinations/${d.slug}`, idList);
    }
  }
  return map;
}

// Travel guides (master plan Wave 2): the "covered elsewhere" pointers and the tours the rule applies to.
function guideEdgeExpectations(routes) {
  const map = new Map();
  for (const entry of routes) {
    if (!/^[/]travel-guide[/][^/]+$/.test(entry.route) || !entry.websiteOutput) continue;
    const page = readJson(entry.websiteOutput).page ?? {};
    const list = [
      ...(page.notHere ?? []).map((n) => ({ label: `notHere ${n.href}`, needle: squash(n.topic) })),
      ...(page.applicableTours ?? []).map((t) => ({ label: `tour ${t.url}`, needle: squash(t.name) })),
    ];
    if (list.length) map.set(entry.route, list);
  }
  return map;
}

// Family menus: a page that carries meta.navLabel is listed, by that name, in the menu of every other
// page of its family (jvto-web reads the names from here and types none). When jvto-web cannot read
// them the menu renders empty with HTTP 200, so the link itself is checked, not just the word.
// Only the families whose pages render a shared menu; /tours/from-* carry a navLabel for the
// navbar only and do not list each other (measured on production 2026-11-21).
const MENU_FAMILIES = ["/travel-guide", "/why-jvto", "/policy"];
// Measured on production 2026-11-21: 18 of the 19 non-hub family pages carry the menu in one <aside>.
// /why-jvto/our-team renders no family menu at all; its sibling links exist only in the site footer,
// which is not what this check is about, so the page is left out until jvto-web gives it the menu.
const PAGES_WITHOUT_MENU = ["/why-jvto/our-team"];
function navExpectations(routes) {
  const named = [];
  for (const entry of routes) {
    const outputPath = path.join(root, entry.websiteOutput ?? "");
    if (!entry.websiteOutput || !existsSync(outputPath)) continue;
    if (entry.route.split("/").length > 3) continue; // menus list the hub and its direct children only
    const page = readJson(entry.websiteOutput).page;
    if (page?.navLabel) named.push({ route: entry.route, label: page.navLabel, hub: `/${entry.route.split("/")[1]}` });
  }
  const map = new Map();
  for (const page of named) {
    if (!MENU_FAMILIES.includes(page.hub) || PAGES_WITHOUT_MENU.includes(page.route)) continue;
    if (page.route === page.hub) continue; // the hub page shows its children as cards, not as the menu
    const siblings = named.filter((other) => other.hub === page.hub && other.route !== page.route);
    map.set(page.route, siblings.map((s) => ({ label: `menu link ${s.route}`, needle: squash(s.label), link: s.route })));
  }
  return map;
}

// The family menu is the page's <aside>. The footer and navbar link some of the same pages by the same
// names, so they are not read: a page whose sidebar is empty must fail even when the footer is intact.
function menuHtml(html) {
  let out = "";
  for (let start = html.indexOf("<aside"); start !== -1; start = html.indexOf("<aside", start + 1)) {
    const end = html.indexOf("</aside>", start);
    if (end === -1) break;
    out += html.slice(start, end);
    start = end;
  }
  return out;
}

// True when the menu has a link to the route whose own text contains the name.
function hasLink(html, route, needle) {
  const menu = menuHtml(html);
  const marker = `href="${route}"`;
  for (let at = menu.indexOf(marker); at !== -1; at = menu.indexOf(marker, at + 1)) {
    const textStart = menu.indexOf(">", at);
    const close = menu.indexOf("</a>", at);
    if (textStart === -1 || close === -1) continue;
    if (visibleText(menu.slice(textStart + 1, close)).includes(needle)) return true;
  }
  return false;
}

async function fetchText(route) {
  const res = await fetch(BASE + route, { headers: { "user-agent": "jvto-ekosistem-parity/1" } });
  if (!res.ok) return { status: res.status, text: "", html: "" };
  const html = await res.text();
  return { status: res.status, text: visibleText(html), html };
}

const index = readJson("5-experience-engine/manifests/route-output-index.json").routes;
const tours = tourExpectations();
const destinations = destinationExpectations();
const menus = navExpectations(index);
const guideEdges = guideEdgeExpectations(index);
// One extra page-level fact: the time-zone section of the booking guide (authored from timezone-rules.json).
const extras = new Map([
  ["/travel-guide/booking-information", [{ label: "time zones Java and Bali", needle: squash("Bali keeps Bali time (WITA, UTC+8), one hour ahead of Java") }]],
]);
const jobs = [];
for (const entry of index) {
  const isReviewOrCrew = /^[/]why-jvto[/](?:reviews|our-team)[/]./.test(entry.route);
  if (isReviewOrCrew) continue;
  const expected = [...expectationsFor(entry), ...(tours.get(entry.route) ?? []), ...(destinations.get(entry.route) ?? []), ...(extras.get(entry.route) ?? []), ...(menus.get(entry.route) ?? []), ...(guideEdges.get(entry.route) ?? [])];
  if (expected.length) jobs.push({ route: entry.route, expected });
}
for (const group of [tours, destinations, extras]) {
  for (const [route, expected] of group) if (!jobs.some((j) => j.route === route)) jobs.push({ route, expected });
}

const failures = [];
let passed = 0;
for (const job of jobs) {
  let missing = job.expected;
  let status = 0;
  for (let attempt = 0; attempt < RETRIES && missing.length; attempt += 1) {
    if (attempt) await new Promise((r) => setTimeout(r, DELAY_MS));
    const page = await fetchText(job.route);
    status = page.status;
    missing = job.expected.filter((e) => (e.link ? !hasLink(page.html, e.link, e.needle) : !page.text.includes(e.needle)));
  }
  const allowed = allow[job.route];
  if (!missing.length) passed += 1;
  else if (allowed) console.log(`allowed ${job.route}: ${allowed}`);
  else failures.push({ route: job.route, status, missing: missing.map((m) => m.label) });
}

console.log(`parity: ${passed}/${jobs.length} routes show their ekosistem text on ${BASE}`);
for (const f of failures) console.log(`FAIL ${f.route} (HTTP ${f.status}): missing ${f.missing.join(", ")}`);
process.exit(failures.length ? 1 : 0);
