// Stored operating records, projected once for every public surface.
// The page renderer expands a grid block that names a projection (`dataRef`), and
// render-llms-txt.mjs prints the same items, so a rule file has one author and two readers.
// Nothing here writes prose: labels frame numbers and lists that the records already hold.
import { readFileSync } from "node:fs";
import path from "node:path";

const FILES = {
  road: "4-operations-core/closure-and-plan-b/road-situation-profiles.json",
  incidents: "1-knowledge-and-evidence-core/destination-knowledge/ijen-incidents.json",
  meeting: "1-knowledge-and-evidence-core/stable-operational-guidance/guest-meeting-protocol.json",
  meals: "4-operations-core/operational-events/meal-logic.json",
  countries: "3-booking-and-journey-core/travelers/country-pax-summary.json",
  vehicles: "2-product-and-commercial-core/luggage-and-pax-rules/vehicle-rooming-pax-rules.json",
};

const year = (date) => String(date ?? "").slice(0, 4);
const MEAL_INCLUDED = { depends_on_package: "When the package lists it", false: "Not included", true: "Included" };

export function loadOperatingFacts(root) {
  const read = (key) => JSON.parse(readFileSync(path.join(root, FILES[key]), "utf8"));
  const incidents = read("incidents");
  const meeting = read("meeting");
  const s = incidents.summary;
  const forged = incidents.forged_certificates;

  // One vehicle per group size: the policy-priority row wins where a size is listed twice.
  const ladder = new Map();
  for (const rule of read("vehicles").vehicleRules ?? []) {
    if (!ladder.has(rule.groupSize) || rule.sourcePriority) ladder.set(rule.groupSize, rule.vehicle);
  }

  return {
    "road-situations": read("road").map((profile) => ({
      title: profile.label,
      where: (profile.applies_to ?? []).join(", "),
      risks: (profile.risks ?? []).join(", "),
      // Each rule keeps the condition it applies under: without it a rule reads as a blanket ban.
      planning: (profile.recommendation_logic ?? [])
        .map((entry) => `When ${String(entry.condition).split("_").join(" ")}: ${entry.recommendation}`)
        .join(" "),
    })),
    "ijen-incident-totals": [
      {
        key: `Deaths on the Kawah Ijen trail reported in the press, ${year(s.first_incident)} to ${year(s.last_incident)}`,
        value: `${s.reported_deaths} reported; ${s.verified_deaths} confirmed by reading the article`,
      },
      {
        key: "Cause given in the press reports",
        value: `${s.reported_medical} medical collapse (${s.verified_medical} confirmed); ${s.reported_falls} fall (${s.verified_deaths - s.verified_medical} confirmed)`,
      },
      {
        key: `Forged health certificates found at the Kawah Ijen ticket counter, ${forged.year}`,
        value: String(forged.reported_count),
      },
      { key: "Register last checked", value: `${incidents.last_verified}. ${incidents.completeness}` },
    ],
    "meeting-points": (meeting.guestFacing ?? []).map((entry) => ({ ...entry })),
    "meeting-messages": (meeting.guestFacingMessages ?? []).map((entry) => ({ key: entry.when, value: entry.message })),
    meals: read("meals").map((meal) => ({
      title: meal.label,
      included: MEAL_INCLUDED[String(meal.included)] ?? String(meal.included),
      note: meal.customer_note,
    })),
    "guest-countries": read("countries")
      .countries.map((entry) => String(entry.country).split(" (")[0])
      .filter((name) => name && name !== "(null)" && name !== "null"),
    "vehicle-ladder": [...ladder].map(([groupSize, vehicle]) => ({ key: groupSize, value: vehicle })),
  };
}

/** Fill every grid block that names a projection; an unknown name is a build error, not an empty card. */
export function expandDataRefs(content, facts) {
  return (function walk(node) {
    if (Array.isArray(node)) return node.map(walk);
    if (!node || typeof node !== "object") return node;
    const out = {};
    for (const [key, value] of Object.entries(node)) out[key] = walk(value);
    if (typeof node.dataRef === "string") {
      const items = facts[node.dataRef];
      if (!Array.isArray(items) || !items.length) throw new Error(`dataRef "${node.dataRef}" names no operating-facts projection`);
      out.items = items;
    }
    return out;
  })(content);
}
