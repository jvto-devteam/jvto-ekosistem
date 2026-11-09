#!/usr/bin/env node
/**
 * Writes the operational profile of each published crew member into people.json (S-CREW, 2026-11-09):
 * destinationCoverage, routeFamiliarity, training, assignmentModel, escalationRole, profileReviewedAt.
 *
 *   node scripts/derive-crew-operational-profile.mjs           # dry run: prints the derived values
 *   node scripts/derive-crew-operational-profile.mjs --write   # writes them into people.json
 *
 * Coverage and routes are derived from the published review corpus (see lib/crew-operational-profile.mjs). Training,
 * assignment and escalation are stated from the sources named in each entry's sourceRefs; nothing is stated for a
 * person the source does not cover (the BBKSDA training decision covers the 7 guides, not the 4 drivers).
 * Only the six fields are touched: they are spliced in as the last keys of each roster object, so the rest of the
 * file keeps its formatting. Re-running replaces them in place.
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DESTINATIONS_FILE, REVIEWS_FILE, deriveDestinationCoverage, deriveRouteFamiliarity } from "./lib/crew-operational-profile.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PEOPLE = "1-knowledge-and-evidence-core/people-and-crew/people.json";
const CONTRACTS = "2-product-and-commercial-core/tour-products";
const REVIEWED_AT = "2026-11-09";
const FIELDS = ["destinationCoverage", "routeFamiliarity", "training", "assignmentModel", "escalationRole", "profileReviewedAt"];

const SRC = {
  hub: "1-knowledge-and-evidence-core/why-jvto/our-team.source.json",
  inclusions: "1-knowledge-and-evidence-core/policies/inclusions-exclusions.source.json",
  contractGuides: `${CONTRACTS}/tours__from-surabaya__ijen-bromo-madakaripura-3d2n.product-contract.json`,
  safety: "1-knowledge-and-evidence-core/travel-guide/safety-on-tours.source.json",
  closures: "1-knowledge-and-evidence-core/travel-guide/weather-and-closures.source.json",
  planB: "4-operations-core/closure-and-plan-b/closure-plan-b-rules.json",
  sop: "1-knowledge-and-evidence-core/health-and-safety-rules/ijen-screening-sop.json",
  schemaFacts: "1-knowledge-and-evidence-core/organization-identity/entity-graph-schema-facts.json",
};

const GROUP_SIZE_RULE =
  "1–3 guests: one English-speaking driver-guide, plus licensed local site guides where required. 4+ guests: a professional driver and a separate escort guide, plus licensed local site guides at key locations.";

function training(member) {
  if (member.role !== "guide") return [];
  return [
    {
      id: "bbksda-guide-training-2024-05",
      name: "BBKSDA-supervised search-and-rescue and emergency first-aid (PPGD) training for HPWKI guides",
      provider: "BBKSDA Jawa Timur",
      location: "Paltuding, Ijen",
      startDate: "2024-05-20",
      endDate: "2024-05-22",
      evidence: `HPWKI guide licence ${member.kta.id}`,
      sourceRefs: [
        { decision: "all-guides-attended-bbksda-training", file: "state/goals.json" },
        { url: "https://ksdae.kehutanan.go.id/publikasi/artikel/pelatihan-pemandu-kawah-ijen-Bpo1lmYE/", label: "BBKSDA report, 24 May 2024" },
        { file: SRC.schemaFacts },
      ],
    },
  ];
}

function assignmentModel(member) {
  const english = member.languages.includes("English");
  let personRole;
  if (member.role === "driver") {
    personRole = english
      ? "Driver-guide for groups of 1–3 guests: drives and guides. Driver for groups of 4+, paired with a separate escort guide."
      : "Driver, paired with an English-speaking escort guide; the contracts give the guiding role on 1–3 guest trips to an English-speaking driver.";
  } else {
    personRole = english
      ? "Escort guide for groups of 4+ guests (briefings, translation, pace, logistics), and licensed (KTA) site guide on the trail where the route requires one."
      : "Licensed (KTA) site guide on the trail where the route requires one; working language Indonesian.";
  }
  return {
    groupSizeRule: GROUP_SIZE_RULE,
    personRole,
    sourceRefs: [{ file: SRC.inclusions }, { file: SRC.contractGuides, field: "inclusions (Tour Guides)" }, { file: SRC.hub, field: "faq: Do guides speak English?" }],
  };
}

function escalationRole(member) {
  if (member.role === "driver") {
    return {
      onTrip: "Drives the private vehicle and owns timing, road conditions and vehicle readiness.",
      escalatesTo: "JVTO operations, which applies the documented closure and Plan B process when access or road conditions change.",
      sourceRefs: [{ file: SRC.hub, field: "dream-team-pairing-how-it-works" }, { file: SRC.contractGuides, field: "journeyResponsibility" }, { file: SRC.planB }],
    };
  }
  return {
    onTrip: "Gives the pre-hike safety briefing and sets the pace; on canyon and waterfall trails the guide decides on the day whether the route is safe.",
    escalatesTo:
      "JVTO operations, led by founder Agung Sambuko (active Tourist Police officer, POLPAR Bondowoso), for route and safety calls; the responsible physician, Dr. Ahmad Irwandanu, for the clinical assessment before the Ijen climb.",
    sourceRefs: [
      { file: SRC.safety },
      { file: SRC.closures },
      { file: SRC.hub, field: "pageContent.leadershipCard" },
      { file: SRC.contractGuides, field: "journeyResponsibility.responsibleTeam" },
      { file: SRC.sop },
    ],
  };
}

/** Index of the brace that closes the object opening at `open`, skipping strings. */
function closingBrace(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      for (i++; text[i] !== '"'; i++) if (text[i] === "\\") i++;
    } else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) return i;
  }
  throw new Error("unbalanced object");
}

export function spliceFields(text, code, values) {
  const at = text.indexOf(`"code": "${code}"`, text.indexOf('"roster"'));
  if (at === -1) throw new Error(`roster member ${code} not found`);
  const open = text.lastIndexOf("{", at);
  const close = closingBrace(text, open);
  let body = text.slice(open, close);
  const keyIndent = (body.match(/\n([ \t]*)"code"/) ?? [, "  "])[1];
  const first = body.search(new RegExp(`,\\s*"(${FIELDS.join("|")})"`));
  if (first !== -1) body = body.slice(0, first);
  body = body.replace(/\s*$/, "");
  const closeIndent = keyIndent.slice(0, Math.max(0, keyIndent.length - 2));
  // Arrays of review ids stay on one line: they are references, not content to read line by line.
  const stringify = (v) => JSON.stringify(v, null, 2).replace(/\[\s+(\d+(?:,\s+\d+)*)\s+\]/g, (_, ids) => `[${ids.split(/,\s+/).join(", ")}]`);
  const added = FIELDS.map((f) => `${keyIndent}"${f}": ${stringify(values[f]).replace(/\n/g, `\n${keyIndent}`)}`).join(",\n");
  return `${text.slice(0, open)}${body},\n${added}\n${closeIndent}${text.slice(close)}`;
}

function main() {
  const read = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), "utf8"));
  const reviews = read(REVIEWS_FILE).reviews;
  const destinations = read(DESTINATIONS_FILE).destinations;
  const contracts = new Map(
    readdirSync(path.join(ROOT, CONTRACTS))
      .filter((f) => f.endsWith(".product-contract.json"))
      .map((f) => read(`${CONTRACTS}/${f}`))
      .map((c) => [c.slug, c]),
  );
  // The checkout may hold the file with CRLF (core.autocrlf): splice on LF, write back with the file's own line ending.
  const raw = readFileSync(path.join(ROOT, PEOPLE), "utf8");
  const crlf = raw.includes("\r\n");
  let text = raw.replace(/\r\n/g, "\n");
  for (const member of JSON.parse(text).crew.roster) {
    const values = {
      destinationCoverage: deriveDestinationCoverage(member.code, reviews, destinations),
      routeFamiliarity: deriveRouteFamiliarity(member.code, reviews, contracts),
      training: training(member),
      assignmentModel: assignmentModel(member),
      escalationRole: escalationRole(member),
      profileReviewedAt: REVIEWED_AT,
    };
    console.log(member.code, values.destinationCoverage.map((d) => `${d.destination} ${d.reviewCount}`).join(", "));
    text = spliceFields(text, member.code, values);
  }
  JSON.parse(text);
  if (process.argv.includes("--write")) {
    writeFileSync(path.join(ROOT, PEOPLE), crlf ? text.replace(/\n/g, "\r\n") : text);
    console.log(`wrote ${PEOPLE}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
