// Tour PDP v2 fields (plan fase 3A, 2026-10-26): derived per product from the destination modules
// (owner pack destination-modules.json, stored verbatim as `pdpModule` beside each destination) and the
// contract's own itinerary days. Nothing here types a visitor-facing word or number: gear items are module
// or contract text, effort levels are module values, ratings are resolved from reviews.json /
// review-platforms.json at read time and the contract only names where they come from.
//
// Used by scripts/derive-tour-pdp-fields.mjs (writes the derived blocks into the contracts) and by
// scripts/test/tour-pdp-v2-contract.test.mjs (fails when a contract drifts from its derivation).

import { readFileSync } from "node:fs";
import path from "node:path";
import { buildAggregateRating, buildPdpReviewNodes } from "./review-schema/build-review-nodes.mjs";

export const DK = "1-knowledge-and-evidence-core/destination-knowledge";
export const TP = "2-product-and-commercial-core/tour-products";
export const REVIEWS = "1-knowledge-and-evidence-core/credentials-and-public-evidence/reviews.json";
export const PLATFORMS = "1-knowledge-and-evidence-core/credentials-and-public-evidence/review-platforms.json";
export const CLOSURES = "4-operations-core/closure-and-plan-b/departure-closures.json";

// Where each module of the owner pack lives. Five destinations have a destination page (content.json);
// Malang and Taman Safari Prigen have none, so their module sits on their destinations-master.json record.
export const MODULE_HOMES = {
  "dest:bromo": { file: `${DK}/mount-bromo.content.json` },
  "dest:ijen": { file: `${DK}/ijen-crater.content.json` },
  "dest:tumpak-sewu": { file: `${DK}/tumpak-sewu-waterfall.content.json` },
  "dest:madakaripura": { file: `${DK}/madakaripura-waterfall.content.json` },
  "dest:papuma": { file: `${DK}/papuma-beach.content.json` },
  "dest:malang": { file: `${DK}/destinations-master.json`, masterId: "5" },
  "dest:taman-safari-prigen": { file: `${DK}/destinations-master.json`, masterId: "38" },
};

// A day visits a destination when one of its non-travel activities is located there. Hotels are not
// visits ("Bromo Hotel", "Your Hotel (Health Screening)"); transfers are not visits either.
export const DAY_MATCHERS = {
  "dest:bromo": /bromo/i,
  "dest:ijen": /ijen/i,
  "dest:tumpak-sewu": /tumpak sewu/i,
  "dest:madakaripura": /madakaripura/i,
  "dest:papuma": /papuma/i,
  "dest:malang": /malang|batu city|jodipan/i,
  "dest:taman-safari-prigen": /safari/i,
};

// The contract `route` names (and the slug) that point at each module, for the "every destination has a
// module" guard.
export const ROUTE_NAMES = {
  "Mount Bromo": "dest:bromo",
  "Ijen Crater": "dest:ijen",
  "Tumpak Sewu Waterfall": "dest:tumpak-sewu",
  "Madakaripura Waterfall": "dest:madakaripura",
  "Papuma Beach": "dest:papuma",
  "Malang City": "dest:malang",
  "Taman Safari Prigen": "dest:taman-safari-prigen",
};

// Module fitness vocabulary, easiest first (owner pack values).
export const FITNESS_ORDER = ["easy", "moderate", "moderate_to_strenuous", "strenuous"];

export const readJson = (root, rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));

export function loadModules(root) {
  const out = {};
  for (const [id, home] of Object.entries(MODULE_HOMES)) {
    const doc = readJson(root, home.file);
    const holder = home.masterId ? (doc.destinations ?? []).find((d) => String(d.id) === home.masterId) : doc;
    if (holder?.pdpModule) out[id] = holder.pdpModule;
  }
  return out;
}

export function dayDestinations(day) {
  const places = (day.activities ?? [])
    .filter((a) => a.type !== "TravelAction")
    .map((a) => String(a.location ?? a.name ?? ""))
    .filter((p) => !/hotel|accommodation/i.test(p));
  return Object.keys(DAY_MATCHERS).filter((id) => places.some((p) => DAY_MATCHERS[id].test(p)));
}

export function deriveDestinationModules(contract) {
  const seen = [];
  for (const day of contract.itineraryDays ?? []) for (const id of dayDestinations(day)) if (!seen.includes(id)) seen.push(id);
  return seen;
}

const gearKey = (s) =>
  String(s)
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z ]/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/s$/, ""))
    .join(" ");

// {item, kind: required|recommended|provided, dayNumbers[], destination}
// - module requiredGear -> "required" on the days that visit the module, unless the contract already lists
//   it as provided (gas mask, headlamp at Ijen) -> "provided" on those days;
// - contract gear.provided items with no module item -> "provided", tour-level (dayNumbers [], destination null);
// - contract gear.recommended -> "recommended", tour-level.
export function deriveGearItems(contract, modules) {
  const provided = contract.gear?.provided ?? [];
  const recommended = contract.gear?.recommended ?? [];
  const providedKeys = new Map(provided.map((p) => [gearKey(p), p]));
  const days = new Map();
  for (const day of contract.itineraryDays ?? []) {
    for (const id of dayDestinations(day)) {
      if (!days.has(id)) days.set(id, []);
      days.get(id).push(day.day);
    }
  }
  const items = [];
  const usedProvided = new Set();
  for (const [id, dayNumbers] of days) {
    for (const item of modules[id]?.requiredGear ?? []) {
      const match = providedKeys.get(gearKey(item));
      if (match) usedProvided.add(match);
      items.push({ item, kind: match ? "provided" : "required", dayNumbers, destination: id });
    }
  }
  for (const p of provided) if (!usedProvided.has(p)) items.push({ item: p, kind: "provided", dayNumbers: [], destination: null });
  for (const r of recommended) items.push({ item: r, kind: "recommended", dayNumbers: [], destination: null });
  return items;
}

// difficulty.overall = the hardest day; days[].effort = the hardest module visited that day, null when the
// day visits none (a transfer day has no module, and no effort is invented for it).
export function deriveDifficulty(contract, modules) {
  const rank = (f) => FITNESS_ORDER.indexOf(f);
  const days = (contract.itineraryDays ?? []).map((day) => {
    const ids = dayDestinations(day).filter((id) => modules[id]?.fitness);
    const effort = ids.map((id) => modules[id].fitness).sort((a, b) => rank(b) - rank(a))[0] ?? null;
    return { dayNumber: day.day, effort, destinations: ids };
  });
  const overall = days.map((d) => d.effort).filter(Boolean).sort((a, b) => rank(b) - rank(a))[0] ?? null;
  return { overall, scale: FITNESS_ORDER, source: "destination pdpModule.fitness", days };
}

// The contract names the sources; the numbers are resolved from them (resolveTourRatings) and are never
// stored in the contract.
export function deriveRatingsSpec() {
  return {
    route: { source: REVIEWS, select: "reviews where packageSlug == contract.slug (hub-eligible)", checkedAt: "lastSynced" },
    operator: { source: PLATFORMS, platform: "Google Maps", checkedAt: "verifiedAt" },
    channel: [
      { source: PLATFORMS, platform: "Trustpilot", checkedAt: "verifiedAt" },
      { source: PLATFORMS, platform: "TripAdvisor", checkedAt: "verifiedAt" },
    ],
  };
}

export function resolveTourRatings(contract, reviewsDoc, platformsDoc) {
  const spec = contract.ratings;
  if (!spec) return null;
  const nodes = buildPdpReviewNodes(reviewsDoc.reviews ?? [], `/${contract.slug}`);
  const agg = buildAggregateRating(nodes);
  const profile = (name) => {
    const p = (platformsDoc.profiles ?? []).find((x) => x.platform === name);
    if (!p || !(p.rating > 0) || !(p.reviewCount >= 1)) return null;
    return { platform: p.platform, ratingValue: p.rating, reviewCount: p.reviewCount, profileUrl: p.profileUrl, source: PLATFORMS, checkedAt: p.verifiedAt ?? null };
  };
  return {
    route: agg ? { ratingValue: agg.ratingValue, reviewCount: agg.reviewCount, source: REVIEWS, checkedAt: reviewsDoc.lastSynced ?? null } : null,
    operator: profile(spec.operator.platform),
    channel: spec.channel.map((c) => profile(c.platform)).filter(Boolean),
  };
}

// Phase 0 publication blockers (owner pack conflict-register.json + plan fase 3, Phase 0). A blocked field
// keeps its current value and is not published as a new fact until its owner signs off.
export function derivePublicationBlockers(contract, destinationModules) {
  const out = [];
  // Every visitor-facing field the contract carries (source_trace is history, publicationBlockers is this list).
  const { source_trace, publicationBlockers, ...visible } = contract;
  const text = JSON.stringify(visible);
  if (/all[- ]inclusive/i.test(text)) out.push({ id: "CONFLICT-ALL-INCLUSIVE", owner: "commercial", field: "presentation.claims" });
  if (destinationModules.includes("dest:ijen")) out.push({ id: "CONFLICT-MINIMUM-AGE", owner: "operations", field: "travelerRequirements.minimumAge" });
  if ((contract.accommodationPlan ?? []).length) out.push({ id: "HOTEL-EXAMPLE-VS-CONFIRMED", owner: "operations", field: "accommodationPlan" });
  out.push({ id: "AVAILABILITY-RESPONSE-SLA", owner: "operations", field: "availability.availabilityResponseSla" });
  return out;
}

// Availability (owner decision via main session, plan fase 4, 2026-10-26): the source is the operations
// closure calendar (closuresRef) plus the contract's own lead time (pickup_coverage.min_lead_time_hours, else
// 24). status "calendar" means: a departure date that is not inside a closure range and is at least
// leadTimeHours ahead may be booked now (instantConfirmationEligible applies ONLY to such a date); a closed
// date is not bookable; no date chosen is not a stock statement. "calendar" is deliberately not an adapter
// status, so build-tourist-trip offerAvailability() emits no schema.org availability (never static InStock).
export const DEFAULT_LEAD_TIME_HOURS = 24;
export function deriveAvailability(contract = {}) {
  const lead = contract.pickup_coverage?.min_lead_time_hours;
  return {
    source: "ops_closure_calendar",
    status: "calendar",
    leadTimeHours: Number.isInteger(lead) && lead > 0 ? lead : DEFAULT_LEAD_TIME_HOURS,
    instantConfirmationEligible: true,
    availabilityResponseSla: null,
    closuresRef: CLOSURES,
  };
}

// beforeYouGo for tours without Ijen (Ijen tours carry the Ijen health-screening flow instead, so null):
// a list of source data, no prose. Per visited destination its module fitness / requiredGear /
// operationalFlags, plus the contract's health_requirements summary. Null when nothing is stored (G3).
export function deriveBeforeYouGo(contract, modules, destinationModules) {
  if (destinationModules.includes("dest:ijen")) return null;
  const destinations = destinationModules
    .filter((id) => modules[id])
    .map((id) => ({ destination: id, fitness: modules[id].fitness ?? null, requiredGear: modules[id].requiredGear ?? [], operationalFlags: modules[id].operationalFlags ?? [], source: MODULE_HOMES[id].file }));
  const hr = contract.health_requirements;
  const health = hr?.requirement_summary ? { summary: hr.requirement_summary, includesIjen: hr.includes_ijen ?? false, source: "health_requirements.requirement_summary" } : null;
  if (!destinations.length && !health) return null;
  return { destinations, health };
}

export function deriveAll(contract, modules) {
  const destinationModules = deriveDestinationModules(contract);
  return {
    destinationModules,
    gearItems: deriveGearItems(contract, modules),
    difficulty: deriveDifficulty(contract, modules),
    ratings: deriveRatingsSpec(),
    availability: deriveAvailability(contract),
    beforeYouGo: deriveBeforeYouGo(contract, modules, destinationModules),
    pdpLayout: "v2",
    pdpLayoutEnabled: true,
    publicationBlockers: derivePublicationBlockers(contract, destinationModules),
  };
}

// Writes JSON keeping the file's own line endings and trailing newline.
export function serializeLike(original, value) {
  const crlf = original.includes("\r\n");
  let s = JSON.stringify(value, null, 2);
  if (crlf) s = s.replace(/\n/g, "\r\n");
  if (/\r?\n$/.test(original)) s += crlf ? "\r\n" : "\n";
  return s;
}
