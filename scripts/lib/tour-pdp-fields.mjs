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
import { loadGeotagNodes, nodeKeyFor, placeOf } from "./geotag-place.mjs";
import { buildAggregateRating, buildPdpReviewNodes, isHubEligible } from "./review-schema/build-review-nodes.mjs";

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
  // CONFLICT-MINIMUM-AGE resolved by the owner 2026-11-27 (goals.json decision ijen-minimum-age-10): Ijen minimum age is 10.
  // HOTEL-EXAMPLE-VS-CONFIRMED: the owner confirmed 2026-11-30 (goals.json hotels-named-instantly-confirmed) that the
  // hotel named for each night is confirmed instantly, so a night blocks only while its status is not "confirmed".
  if ((contract.accommodationPlan ?? []).some((a) => a.status !== "confirmed")) out.push({ id: "HOTEL-EXAMPLE-VS-CONFIRMED", owner: "operations", field: "accommodationPlan" });
  // AVAILABILITY-RESPONSE-SLA: set to "instant" by the owner 2026-11-30 (goals.json availability-sla-instant).
  if (!contract.availability?.availabilityResponseSla) out.push({ id: "AVAILABILITY-RESPONSE-SLA", owner: "operations", field: "availability.availabilityResponseSla" });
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
    // Owner 2026-11-30 (goals.json availability-sla-instant): a bookable calendar date is confirmed instantly.
    availabilityResponseSla: "instant",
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

// ---- Redesign visuals and featured content (plan fase 5, 2026-10-26) ----
// Additive. No visitor text is copied: an image is a URL already in the contract (or in vehicle-plans.json),
// and each entry names the field it came from (`source` / `ref`, a path that resolveRef reads verbatim).

export const VEHICLE_PLANS = "4-operations-core/vehicle-assignment/vehicle-plans.json";
export const VEHICLE_RULES = "2-product-and-commercial-core/luggage-and-pax-rules/vehicle-rooming-pax-rules.json";
// v1 TourDetail.tsx printed this jeep picture as a fixed path (jvto-web public/assets/img/cars/jeep.webp);
// vehicle-plans.json jeepSpecs carries no banner, so the path is recorded here with that origin.
export const JEEP_IMAGE = { src: "/assets/img/cars/jeep.webp", source: "jvto-web public/assets/img/cars/jeep.webp (v1 TourDetail.tsx jeep slide)" };
export const REVIEW_DISTRIBUTION_MIN = 5;

export function loadDeriveContext(root) {
  return { vehiclePlans: readJson(root, VEHICLE_PLANS), vehicleRules: readJson(root, VEHICLE_RULES).vehicleRules ?? [], geotagNodes: loadGeotagNodes(root) };
}

// "a.b[2].c" -> value (undefined when the path does not exist).
export function resolveRef(obj, ref) {
  if (typeof ref !== "string" || !ref) return undefined;
  let cur = obj;
  for (const part of ref.match(/[^.[\]]+/g) ?? []) {
    if (cur == null) return undefined;
    cur = cur[/^\d+$/.test(part) ? Number(part) : part];
  }
  return cur;
}

const isHotelPlace = (a) => /hotel|accommodation|homestay|check-?in/i.test(`${a.location ?? ""} ${a.name ?? ""}`) || a.type === "CheckInAction";

// One image per itinerary day. Order: the day's sightseeing stop (an activity that is not a transfer and not
// the hotel) -> a transfer's destination picture -> v1 getDayImage (gallery[day-1]) -> the hotel activity ->
// the tour imageUrl. An image already used by an earlier day is skipped while another candidate exists.
export function deriveDayImages(contract) {
  const used = new Set();
  const gallery = contract.gallery ?? [];
  return (contract.itineraryDays ?? []).map((day, di) => {
    const acts = (day.activities ?? []).map((a, ai) => ({ a, ref: `itineraryDays[${di}].activities[${ai}].locationImage` })).filter(({ a }) => a.locationImage);
    const tiers = [
      acts.filter(({ a }) => a.type !== "TravelAction" && !isHotelPlace(a)),
      acts.filter(({ a }) => a.type === "TravelAction"),
      gallery[day.day - 1] ? [{ a: { locationImage: gallery[day.day - 1] }, ref: `gallery[${day.day - 1}]` }] : [],
      acts.filter(({ a }) => a.type !== "TravelAction" && isHotelPlace(a)),
      contract.imageUrl ? [{ a: { locationImage: contract.imageUrl }, ref: "imageUrl" }] : [],
    ].flat();
    const pick = tiers.find(({ a }) => !used.has(a.locationImage)) ?? tiers[0] ?? null;
    if (pick) used.add(pick.a.locationImage);
    return { dayNumber: day.day, image: pick?.a.locationImage ?? null, source: pick?.ref ?? null };
  });
}

// Pickup: the start time is day 1's first activity timeWindow. The map link runs from where the guest is picked up
// (day 1's first activity fromLocation, else the tour's originCity) through each destination the tour visits, in
// itinerary order (destinationModules "dest:x" -> geotag node x), to where they are dropped (the last activity's
// toLocation, else endCity); every point is its node in the route geotag index. A TravelAction's locationGeo is
// where that leg goes (the first stop), so it is never the pickup point. Hotels resolve to their city zone only.
export function derivePickup(contract, ctx, destinationModules = deriveDestinationModules(contract)) {
  const days = contract.itineraryDays ?? [];
  const firstIdx = 0, lastDay = days.length - 1, lastIdx = (days[lastDay]?.activities?.length ?? 0) - 1;
  const first = days[0]?.activities?.[firstIdx] ?? null;
  const last = days[lastDay]?.activities?.[lastIdx] ?? null;
  const time = first?.timeWindow ?? null;
  const nodes = ctx?.geotagNodes ?? new Map();
  const end = (location, locationRef, city, cityRef) => {
    const key = nodeKeyFor(location, city);
    const place = placeOf(nodes, key);
    if (!place) return null;
    // ref names the contract field the point was read from: the activity location when it names the place itself.
    const ref = location && nodeKeyFor(location) === key ? locationRef : cityRef;
    return { ref, node: place.id, name: place.name, lat: place.lat, lng: place.lng };
  };
  const origin = end(first?.fromLocation, `itineraryDays[0].activities[${firstIdx}].fromLocation`, contract.originCity, "originCity");
  const destination = end(last?.toLocation, `itineraryDays[${lastDay}].activities[${lastIdx}].toLocation`, contract.endCity, "endCity");
  const waypoints = destinationModules
    .map((id) => {
      const place = placeOf(nodes, String(id).replace(/^dest:/, "").replace(/-/g, "_"));
      return place ? { ref: `destinationModules[${destinationModules.indexOf(id)}]`, node: place.id, name: place.name, lat: place.lat, lng: place.lng } : null;
    })
    .filter(Boolean);
  const at = (p) => `${p.lat},${p.lng}`;
  const mapsUrl = origin && destination
    ? `https://www.google.com/maps/dir/?api=1&origin=${at(origin)}&destination=${at(destination)}${waypoints.length ? `&waypoints=${waypoints.map(at).join("%7C")}` : ""}&travelmode=driving`
    : null;
  return { startTime: time, startTimeRef: time ? "itineraryDays[0].activities[0].timeWindow" : null, origin, waypoints, destination, mapsUrl };
}

// Vehicle pictures per row of the owner's vehicle-capacity ladder: a row naming a Hiace gets the plan's Hiace
// banner, a row naming an MPV / Avanza the MPV banner (a mixed row gets both). The jeep picture is added when
// the tour visits a destination the plan lists in jeepRequiredAt (Bromo).
export function deriveVehicleImages(contract, ctx, destinationModules) {
  const entries = ctx?.vehiclePlans?.vehiclePlans ?? [];
  const pi = entries.findIndex((v) => v.packageSlugs?.includes(contract.slug));
  if (pi < 0) return null;
  const plan = entries[pi].vehiclePlan ?? {};
  const banner = (type) => {
    const i = (plan.primary ?? []).findIndex((p) => p.type === type && p.banner);
    return i < 0 ? null : { type, src: plan.primary[i].banner, ref: `vehiclePlans[${pi}].vehiclePlan.primary[${i}].banner` };
  };
  const rows = (ctx.vehicleRules ?? []).map((r, ruleIndex) => {
    const v = String(r.vehicle ?? "");
    const images = [/hiace/i.test(v) ? banner("Hiace") : null, /\bmpv\b|avanza/i.test(v) ? banner("MPV") : null].filter(Boolean);
    return { ruleIndex, groupSize: r.groupSize, images };
  });
  const jeepAt = plan.jeepRequiredAt ?? [];
  const jeep = plan.jeepSpecs && jeepAt.includes("mount-bromo") && destinationModules.includes("dest:bromo") ? { ...JEEP_IMAGE, specsRef: `vehiclePlans[${pi}].vehiclePlan.jeepSpecs` } : null;
  return { plansSource: VEHICLE_PLANS, rulesSource: VEHICLE_RULES, rows, jeep };
}

// "Good to know": refs only (the page resolves the text verbatim; nothing is copied, one fact one home).
// Ijen health screening first on Ijen tours, then travelerRequirements (a requirement that restates the
// screening, or any age statement on an Ijen tour, is left out), the overall effort level, and the module
// operationalFlags of non-Ijen tours (ids; the page labels them).
const AGE = /\bage\b|\byears?\b|\d+\s*\+/i;
export function deriveGoodToKnow(contract, difficulty, beforeYouGo, destinationModules) {
  const ijen = destinationModules.includes("dest:ijen");
  const out = [];
  const hr = contract.health_requirements;
  if (hr?.includes_ijen && hr.requirement_summary) out.push({ id: "ijen-health-screening", kind: "health", ref: "health_requirements.requirement_summary" });
  (contract.travelerRequirements ?? []).forEach((t, i) => {
    if (typeof t !== "string" || !t.trim()) return;
    if (ijen && (AGE.test(t) || /health screening/i.test(t))) return;
    out.push({ id: `requirement-${i + 1}`, kind: "requirement", ref: `travelerRequirements[${i}]` });
  });
  if (difficulty?.overall) out.push({ id: "effort", kind: "effort", ref: "difficulty.overall", value: difficulty.overall });
  (beforeYouGo?.destinations ?? []).forEach((d, di) =>
    (d.operationalFlags ?? []).forEach((f, fi) => out.push({ id: `flag-${d.destination.replace(/^dest:/, "")}-${f}`, kind: "operationalFlag", destination: d.destination, ref: `beforeYouGo.destinations[${di}].operationalFlags[${fi}]`, value: f })),
  );
  return out;
}

// Spec only; the counts are resolved at read time (resolveReviewDistribution), never stored, as for ratings.
export function deriveReviewDistributionSpec() {
  return { source: REVIEWS, select: "hub-eligible reviews where packageSlug == contract.slug", minReviews: REVIEW_DISTRIBUTION_MIN, scale: [5, 4, 3, 2, 1] };
}

export function resolveReviewDistribution(contract, reviewsDoc) {
  const spec = contract.reviewDistribution;
  if (!spec) return null;
  const mine = (reviewsDoc.reviews ?? []).filter((r) => String(r.packageSlug ?? "").replace(/^\/+/, "") === contract.slug).filter(isHubEligible);
  if (mine.length < spec.minReviews) return null;
  const counts = Object.fromEntries(spec.scale.map((s) => [s, 0]));
  for (const r of mine) counts[Math.round(Number(r.star))] += 1;
  return { counts, total: mine.length, source: REVIEWS, checkedAt: reviewsDoc.lastSynced ?? null };
}

// Top 3 hub-eligible reviews of this tour, ids only: highest star, then naming a crew member (crewCodes), then
// a longer text (>= 200 characters), then the most recent, then the longer, then the lower id.
export function deriveFeaturedReviews(contract, reviewsDoc) {
  const mine = (reviewsDoc.reviews ?? []).filter((r) => String(r.packageSlug ?? "").replace(/^\/+/, "") === contract.slug).filter(isHubEligible);
  const key = (r) => [Number(r.star), (r.crewCodes ?? []).length ? 1 : 0, r.review.length >= 200 ? 1 : 0, String(r.date ?? ""), r.review.length, -Number(r.id)];
  const cmp = (a, b) => {
    const ka = key(a), kb = key(b);
    for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) return ka[i] > kb[i] ? -1 : 1;
    return 0;
  };
  return {
    source: REVIEWS,
    rule: "hub-eligible reviews of this tour; star desc, crewCodes first, text >= 200 chars first, date desc, length desc",
    ids: mine.sort(cmp).slice(0, 3).map((r) => r.id),
  };
}

export function deriveAll(contract, modules, ctx) {
  const destinationModules = deriveDestinationModules(contract);
  const difficulty = deriveDifficulty(contract, modules);
  const beforeYouGo = deriveBeforeYouGo(contract, modules, destinationModules);
  const availability = deriveAvailability(contract);
  return {
    destinationModules,
    gearItems: deriveGearItems(contract, modules),
    difficulty,
    ratings: deriveRatingsSpec(),
    availability,
    beforeYouGo,
    pdpLayout: "v2",
    pdpLayoutEnabled: true,
    publicationBlockers: derivePublicationBlockers({ ...contract, availability }, destinationModules),
    dayImages: deriveDayImages(contract),
    pickup: derivePickup(contract, ctx, destinationModules),
    vehicleImages: deriveVehicleImages(contract, ctx, destinationModules),
    goodToKnow: deriveGoodToKnow(contract, difficulty, beforeYouGo, destinationModules),
    reviewDistribution: deriveReviewDistributionSpec(),
    packageCode: String(contract.packageId ?? "").replace(/^package-/, "") || null,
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

// ---- Contract-derived FAQs (master plan Wave 3, R BP-35, 2026-11-30) ----
// Per tour, Q&A composed only from the contract's own values (pickup_coverage, itineraryDays, offers.tiers,
// channelMetadata, destinationModules) and ekosistem rules (vehicle plan, Bromo jeep rule, closure plan B,
// deposit rules, destination pdpModule). The wording is the template set tour-detail-copy.json derivedFaq;
// nothing here types a visitor-facing sentence. The hotel FAQ names each night's hotel and states it confirmed only
// when every night carries status "confirmed" (owner 2026-11-30, hotels-named-instantly-confirmed), plus the rooming
// rules of vehicle-rooming-pax-rules.json. No closure remedy (one home: the policy, projected by the spine FAQ
// tour-volcano-closure) and no spine sentence (the 20% deposit and the 14-day rule live in tour-booking-deposit).
//
// Days come from the activities (dayDestinations), never from itineraryDays[].title: on three contracts the
// titles are one day off from their activities (reported to the owner), and every derived FAQ must agree with
// the others on which day a stop is visited.
//
// Wiring: scripts/derive-tour-pdp-fields.mjs writes mergeContractFaqs() into contract.faqs, the ONE array behind
// the visible "Tour FAQs" section and FAQPage (jvto-web pdpPage.tsx packageFaqs -> resolveVisibleTourFaqs).
// Hand-written items come first and stay verbatim; derived items carry `derived: true` so the next run replaces
// only its own; a derived item whose topic a hand-written one already covers is skipped.
// A nested value missing from a record (an activity timeWindow, a module name) throws on purpose: the derive run
// stops and the record gets fixed, rather than publishing a half sentence. A missing top-level input drops
// that FAQ (G3).

export const TOUR_DETAIL_COPY = "1-knowledge-and-evidence-core/tours/tour-detail-copy.json";
export const CLOSURE_RULES = "4-operations-core/closure-and-plan-b/closure-plan-b-rules.json";
export const DEPOSIT_RULES = "2-product-and-commercial-core/deposit-rules/deposit-and-balance-rules.json";

// Which closure-plan-b watchedConditions belong to a module (Yadnya Kasada is a Bromo ceremony per the
// weather-and-closures guide). A module with no entry watches nothing named in the rule file.
const CLOSURE_MATCHERS = {
  "dest:bromo": /bromo|kasada/i,
  "dest:ijen": /ijen/i,
  "dest:tumpak-sewu": /tumpak sewu/i,
  "dest:madakaripura": /madakaripura/i,
};

// A hand-written contract FAQ whose question matches one of these already answers that derived topic.
export const DERIVED_FAQ_TOPICS = {
  pickup: /pick[- ]?up/i,
  route: /\border\b|itinerary|where does .* end/i,
  "group-size": /solo|group size|minimum (number|group)/i,
  "vehicle-luggage": /vehicle|luggage|baggage/i,
  "stop-requirements": /require|fitness|minimum age/i,
  "closure-plan-b": /clos(ed|ure)|restrict/i,
  deposit: /deposit|balance/i,
  hotel: /hotel|accommodation|where (do|will) (i|we) stay|\broom/i,
};

// Everything deriveContractFaqs reads besides the contract, loaded once.
export function loadFaqContext(root) {
  const rulesDoc = readJson(root, VEHICLE_RULES);
  return {
    modules: loadModules(root),
    templates: readJson(root, TOUR_DETAIL_COPY).derivedFaq,
    vehiclePlans: readJson(root, VEHICLE_PLANS),
    bromoJeepRule: rulesDoc.bromoJeepRule ?? null,
    roomingRules: rulesDoc.roomingRules ?? [],
    closureRules: readJson(root, CLOSURE_RULES),
    depositRules: readJson(root, DEPOSIT_RULES).rules ?? [],
  };
}

// "{a} and {b}" filler; a token with no value throws, so a half-filled answer is never published. Tokens named in
// `optional` may be "" (an optional fragment such as ", minimum age 10").
function fill(template, values, where, optional = []) {
  if (typeof template !== "string") throw new Error(`derivedFaq template missing: ${where}`);
  return template.replace(/\{([A-Za-z]+)\}/g, (_, k) => {
    const v = values[k];
    if (v === "" && optional.includes(k)) return "";
    if (v === undefined || v === null || v === "") throw new Error(`derivedFaq ${where}: no value for {${k}}`);
    return String(v);
  });
}
// Collapses the spaces an empty fragment leaves before punctuation or beside another space.
const tidy = (s) => s.replace(/\s+([.;,])/g, "$1").replace(/\s{2,}/g, " ").trim();
const joinList = (items, t) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(t.list.comma)}${t.list.and}${items.at(-1)}`);
const money = (n, t) => fill(t.deposit.money, { amount: String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",") }, "deposit.money");
const dayList = (days, t) => joinList(days.map(String), t);

function moduleDays(contract) {
  const out = new Map();
  for (const day of contract.itineraryDays ?? []) for (const id of dayDestinations(day)) out.set(id, [...(out.get(id) ?? []), day.day]);
  return out;
}

function faqPickup(contract, t) {
  const day1 = contract.itineraryDays?.[0];
  const step = (day1?.activities ?? []).find((a) => a.type === "TravelAction") ?? day1?.activities?.[0];
  const cities = contract.pickup_coverage?.supported_pickup_cities ?? [];
  if (!step || !cities.length) return null;
  const values = {
    pickupCities: joinList(cities, t),
    pickupTime: step.timeWindow,
    pickupStep: step.name,
    pickupFrom: step.fromLocation,
    leadTimeHours: deriveAvailability(contract).leadTimeHours,
  };
  return { id: "pickup", question: fill(t.pickup.question, contract, "pickup.question"), answer: fill(step.fromLocation ? t.pickup.answer : t.pickup.answerNoFrom, values, "pickup.answer") };
}

// Day list from the activities: the stops a day visits (dayDestinations, the same source as the stop and vehicle
// FAQs), or for a day that visits none, where its last transfer goes. A day with neither drops the FAQ.
function faqRoute(contract, t, ctx) {
  const days = contract.itineraryDays ?? [];
  const last = days.at(-1)?.activities?.at(-1);
  if (!days.length || !last) return null;
  const lines = [];
  for (const d of days) {
    const stops = dayDestinations(d).map((id) => ctx.modules?.[id]?.name).filter(Boolean);
    if (stops.length) {
      lines.push(fill(t.route.day, { day: d.day, stops: joinList(stops, t) }, "route.day"));
      continue;
    }
    const to = (d.activities ?? []).filter((a) => a.type === "TravelAction").at(-1)?.toLocation;
    if (!to) return null;
    lines.push(fill(t.route.dayTravel, { day: d.day, to }, "route.dayTravel"));
  }
  const values = {
    days: lines.join(" "),
    originCity: contract.originCity,
    endCity: contract.endCity,
    lastDay: days.at(-1).day,
    lastTime: last.timeWindow,
    lastStep: last.name,
  };
  return { id: "route", question: fill(t.route.question, contract, "route.question"), answer: fill(t.route.answer, values, "route.answer") };
}

// Answer-first: "No." when no tier starts at 1 guest (the contract's channelMetadata.minPaxOperational and its
// tiers), "Yes." when one does. package-pricing-matrix.json: solo (1 pax) is offered only on some packages.
function faqGroupSize(contract, t) {
  const tiers = [...(contract.offers?.tiers ?? [])].filter((x) => Number(x.paxMin) > 0).sort((a, b) => a.paxMin - b.paxMin);
  if (!tiers.length) return null;
  const minPax = tiers[0].paxMin;
  const operational = contract.channelMetadata?.minPaxOperational ?? minPax;
  if (operational !== minPax) return null; // two minimums in one contract: publish neither
  const label = (x) =>
    !(x.paxMax > 0)
      ? fill(t.groupSize.openTier, { min: x.paxMin }, "groupSize.openTier")
      : x.paxMax === x.paxMin
        ? String(x.paxMin)
        : fill(t.groupSize.range, { min: x.paxMin, max: x.paxMax }, "groupSize.range");
  const prices = tiers.map((x) => Number(x.pricePerPerson));
  const falls = prices.every((p, i) => i === 0 || p < prices[i - 1]);
  const values = { tiers: joinList(tiers.map(label), t), minPax, falls: falls ? t.groupSize.falls : "" };
  const answer = tidy(fill(minPax === 1 ? t.groupSize.answerSolo : t.groupSize.answerMinPax, values, "groupSize.answer", ["falls"]));
  return { id: "group-size", question: fill(t.groupSize.question, contract, "groupSize.question"), answer };
}

// Only what is specific to this tour: the plan's vehicles that seat a group inside the tour's pax range, with
// their luggage space (vehicle-plans.json), and the Bromo jeep day. The full ladder stays in the vehicle block.
function faqVehicle(contract, t, ctx) {
  const plan = (ctx.vehiclePlans?.vehiclePlans ?? []).find((v) => v.packageSlugs?.includes(contract.slug))?.vehiclePlan;
  const tiers = (contract.offers?.tiers ?? []).filter((x) => Number(x.paxMin) > 0);
  if (!plan || !tiers.length) return null;
  const minPax = Math.min(...tiers.map((x) => x.paxMin));
  const open = tiers.some((x) => !(x.paxMax > 0));
  const maxPax = open ? Infinity : Math.max(...tiers.map((x) => x.paxMax));
  const vehicles = [...(plan.primary ?? [])].filter((p) => p.maxPax > 0 && p.baggageCapacity).sort((a, b) => a.maxPax - b.maxPax);
  // A vehicle applies when the tour's pax range reaches its seats. Its seat count is stated as "up to N", never as
  // a range clipped to the tour minimum ("2-3 guests" is retired, decision vehicle-capacity-ladder).
  const items = [];
  let from = 1;
  for (const v of vehicles) {
    const applies = Math.max(from, minPax) <= Math.min(v.maxPax, maxPax);
    from = v.maxPax + 1;
    if (!applies) continue;
    const vehicle = String(v.model ?? "").includes(v.type) ? v.model : `${v.type} (${v.model})`;
    items.push(fill(t.vehicle.item, { vehicle, max: v.maxPax, capacity: v.baggageCapacity }, "vehicle.item"));
  }
  if (!items.length) return null;
  const largest = vehicles.at(-1).maxPax;
  let answer = maxPax > largest ? fill(t.vehicle.answer, { items: items.join(t.vehicle.itemJoin) }, "vehicle.answer") : `${items.join(t.vehicle.itemJoin)}.`;
  const bromoDays = moduleDays(contract).get("dest:bromo");
  if (bromoDays && ctx.bromoJeepRule?.rule && (plan.jeepRequiredAt ?? []).includes("mount-bromo")) {
    answer += fill(t.vehicle.jeep, { days: dayList(bromoDays, t), stopName: ctx.modules?.["dest:bromo"]?.name, rule: ctx.bromoJeepRule.rule }, "vehicle.jeep");
  }
  return { id: "vehicle-luggage", question: fill(t.vehicle.question, contract, "vehicle.question"), answer: tidy(answer) };
}

function faqStopRequirements(contract, t, ctx) {
  const modules = ctx.modules ?? {};
  const days = moduleDays(contract);
  const gear = deriveGearItems(contract, modules);
  const hr = contract.health_requirements;
  const stops = [...days].filter(([id]) => modules[id]).map(([id, dayNumbers]) => {
    const m = modules[id];
    const items = gear.filter((g) => g.destination === id).map((g) => (g.kind === "provided" ? fill(t.stopRequirements.provided, g, "stopRequirements.provided") : g.item));
    let s = tidy(
      fill(
        t.stopRequirements.stop,
        {
          stopName: m.name,
          days: dayList(dayNumbers, t),
          fitness: String(m.fitness ?? "").replace(/_/g, " "),
          age: Number.isInteger(m.minimumAge) ? fill(t.stopRequirements.age, m, "stopRequirements.age") : "",
          gear: items.length ? fill(t.stopRequirements.gear, { items: joinList(items, t) }, "stopRequirements.gear") : "",
        },
        "stopRequirements.stop",
        ["age", "gear"],
      ),
    );
    // Mandatory for every guest (locked rule); the gate is the contract's includes_ijen.
    if (id === "dest:ijen" && hr?.includes_ijen === true) s += fill(t.stopRequirements.health, {}, "stopRequirements.health");
    return s;
  });
  if (!stops.length) return null;
  return { id: "stop-requirements", question: fill(t.stopRequirements.question, contract, "stopRequirements.question"), answer: stops.join(t.stopRequirements.stopJoin) };
}

// Outcome first, in guest wording (the template); the rule file is the fact source: the FAQ is published only
// while its plan B still contacts the guest, explains and proposes alternatives, and the alternatives are
// passed as data. Step 4 (the payment remedy) is never used: the policy owns it (closure-remedy-single-rule).
function faqClosure(contract, t, ctx) {
  const rules = ctx.closureRules ?? {};
  const ids = deriveDestinationModules(contract).filter((id) => CLOSURE_MATCHERS[id]);
  const conditions = (rules.watchedConditions ?? []).filter((c) => ids.some((id) => CLOSURE_MATCHERS[id].test(c)));
  const steps = rules.planBSteps ?? [];
  const contact = steps.some((s) => /^contact guest in advance where possible\.?$/i.test(s.trim()));
  const explain = steps.some((s) => /^explain what changed and why\.?$/i.test(s.trim()));
  const alternatives = steps.map((s) => s.trim().match(/^propose reasonable alternatives such as (.+?)\.?$/i)?.[1]).find(Boolean);
  if (!conditions.length || !contact || !explain || !alternatives || !rules.restrictionBoundary) return null;
  const labels = t.closure.conditionLabels ?? {};
  const values = {
    alternatives,
    conditions: conditions.map((c) => labels[c] ?? c).join(t.closure.conditionJoin),
    boundary: rules.restrictionBoundary,
  };
  return { id: "closure-plan-b", question: fill(t.closure.question, contract, "closure.question"), answer: fill(t.closure.answer, values, "closure.answer") };
}

// Worked on the 2-guest tier: the first price every tour surface shows (goals.json tour-display-price-two-pax).
// Deposit = ceil(total x standard %), as jvto-web src/lib/checkout/pricing.ts downPaymentForDays computes it.
// The 20% rule and the 14-day rule are not restated: the spine FAQ tour-booking-deposit says them on every PDP.
function faqDeposit(contract, t, ctx) {
  const rule = (id) => (ctx.depositRules ?? []).find((r) => r.id === id);
  const std = rule("standard-deposit");
  const card = rule("card-qris-balance-deadline");
  const bank = rule("bank-wise-balance-deadline");
  const two = (contract.offers?.tiers ?? []).find((x) => x.paxMin === 2 && x.paxMax === 2) ?? null;
  if (!(std?.value > 0) || !card || !bank || !two || !(two.pricePerPerson > 0)) return null;
  if (Number(contract.deposit?.standard_deposit_value ?? std.value) !== std.value) return null;
  const total = two.pricePerPerson * 2;
  const values = {
    pax: 2,
    price: money(two.pricePerPerson, t),
    total: money(total, t),
    deposit: money(Math.ceil((total * std.value) / 100), t),
    cardDays: card.deadlineDaysBeforeDay1,
    bankDays: bank.deadlineDaysBeforeDay1,
  };
  return { id: "deposit", question: fill(t.deposit.question, contract, "deposit.question"), answer: fill(t.deposit.answer, values, "deposit.answer") };
}

// Each night's hotel, stated confirmed only when every night is (a night without status drops the FAQ, G3), then
// the rooming rules verbatim from vehicle-rooming-pax-rules.json.
function faqHotel(contract, t, ctx) {
  const nights = contract.accommodationPlan ?? [];
  const rooming = ctx.roomingRules ?? [];
  if (!nights.length || !rooming.length || nights.some((a) => a.status !== "confirmed")) return null;
  const list = nights.map((a) => fill(t.hotel.night, { night: a.night, hotel: a.name, area: a.area }, "hotel.night")).join(t.hotel.nightJoin);
  const rooms = rooming.map((r) => (/[.]$/.test(r.trim()) ? r.trim() : `${r.trim()}.`)).join(" ");
  return { id: "hotel", question: fill(t.hotel.question, contract, "hotel.question"), answer: fill(t.hotel.answer, { nights: list, rooming: rooms }, "hotel.answer") };
}

// [{id, question, answer, source}] in a fixed order; a FAQ whose inputs are missing is left out (G3).
export function deriveContractFaqs(contract, ctx) {
  const t = ctx?.templates;
  if (!t) throw new Error("deriveContractFaqs: ctx.templates (tour-detail-copy.json derivedFaq) is required");
  const sources = {
    pickup: "pickup_coverage + itineraryDays[0]",
    route: "itineraryDays[].activities (dayDestinations) + originCity/endCity",
    "group-size": "offers.tiers + channelMetadata.minPaxOperational",
    "vehicle-luggage": `${VEHICLE_PLANS} + ${VEHICLE_RULES} bromoJeepRule`,
    "stop-requirements": "destination pdpModule + gear + health_requirements",
    "closure-plan-b": CLOSURE_RULES,
    deposit: `${DEPOSIT_RULES} + offers.tiers`,
    hotel: `accommodationPlan[].status + ${VEHICLE_RULES} roomingRules`,
  };
  return [faqPickup(contract, t), faqRoute(contract, t, ctx), faqGroupSize(contract, t), faqVehicle(contract, t, ctx), faqStopRequirements(contract, t, ctx), faqClosure(contract, t, ctx), faqDeposit(contract, t, ctx), faqHotel(contract, t, ctx)]
    .filter(Boolean)
    .map((f) => ({ ...f, source: sources[f.id] }));
}

// The contract.faqs array derive-tour-pdp-fields.mjs writes: hand-written items first, verbatim and in order;
// then the derived ones as {id, derived: true, question, answer}, minus any whose topic a hand-written question
// already covers. Previously derived items (derived: true) are dropped and rebuilt.
export function mergeContractFaqs(contract, ctx) {
  const hand = (contract.faqs ?? []).filter((f) => f?.derived !== true);
  const covered = (id) => hand.some((f) => DERIVED_FAQ_TOPICS[id]?.test(String(f.question ?? "")));
  const derived = deriveContractFaqs(contract, ctx)
    .filter((f) => !covered(f.id))
    .map((f) => ({ id: `derived-${f.id}`, derived: true, question: f.question, answer: f.answer }));
  return [...hand, ...derived];
}
