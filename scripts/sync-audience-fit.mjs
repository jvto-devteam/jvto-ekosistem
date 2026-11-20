import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { earlyStarts, earlyStartSentence } from "./lib/pdp-text-rules.mjs";

const ROOT = process.cwd();
const PRODUCTS_DIR = path.join(ROOT, "2-product-and-commercial-core", "tour-products");
const WRITE = process.argv.includes("--write");

const REF = {
  closure: "4-operations-core/closure-and-plan-b/closure-plan-b-rules.json",
  health: "1-knowledge-and-evidence-core/health-and-safety-rules/ijen-screening-sop.json",
  policy: "1-knowledge-and-evidence-core/policies/inclusions-exclusions.source.json",
  team: "1-knowledge-and-evidence-core/people-and-crew/people.json",
};

function item(audienceId, label, dimension, fitReason, tripEvidence, preparationNeeded, evidenceRefs) {
  return { audienceId, label, dimension, fitReason, tripEvidence, preparationNeeded, evidenceRefs };
}

function buildAudienceFit(pkg, sourceRef) {
  const days = pkg.itineraryDays?.length ?? pkg.durationDays ?? 0;
  const route = (pkg.route ?? []).join(" · ");
  const lower = `${pkg.name} ${route}`.toLowerCase();
  const origin = pkg.originCity || pkg.startLocations?.[0] || "East Java";
  const end = pkg.endCity || pkg.endLocations?.[0] || "the listed final destination";
  // Pace reality the guest plans around: the effort level and every pre-dawn start, both
  // read from the contract so the fit card and the day plan cannot disagree.
  const paceFacts = [
    pkg.physicalDifficulty ? `Effort level: ${String(pkg.physicalDifficulty).replace(/_/g, " ")}.` : null,
    earlyStartSentence(earlyStarts(pkg)) || null,
  ].filter(Boolean);
  const fits = [
    item(
      `origin-${String(origin).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      `Travelers starting in ${origin}`,
      "origin",
      `The private itinerary begins in ${origin} and manages the route through to ${end}.`,
      [`Start: ${origin}`, `Final handover: ${end}`],
      ["Confirm the exact pickup and final drop-off details before travel."],
      [sourceRef],
    ),
  ];

  if (days <= 2) {
    fits.push(item(
      "short-east-java-window",
      "Travelers with a short East Java window",
      "duration",
      `The itinerary concentrates the listed activities into ${days} day${days === 1 ? "" : "s"}.`,
      [`${days}-day itinerary`, pkg.operationalComplexityNote].filter(Boolean),
      [...paceFacts, "Be ready for the transfer windows shown in the itinerary."],
      [sourceRef],
    ));
  } else if ((pkg.route?.length ?? 0) >= 3 || days >= 4) {
    fits.push(item(
      "multi-stop-overland",
      "Travelers who want one operator across a multi-stop route",
      "pace",
      `JVTO coordinates ${days} days across ${pkg.route?.length ?? 0} principal stops instead of selling each transfer separately.`,
      [`Route: ${route}`, pkg.operationalComplexityNote].filter(Boolean),
      [...paceFacts, "Plan for repeated hotel departures, road transfers and destination-specific start times."],
      [sourceRef, REF.closure],
    ));
  } else {
    fits.push(item(
      "focused-multiday-route",
      "Travelers who prefer a focused private multi-day route",
      "pace",
      `The ${days}-day sequence keeps transport, accommodation and destination timing under one operating plan.`,
      [`Route: ${route}`, pkg.operationalComplexityNote].filter(Boolean),
      [...paceFacts, "Review the daily departure times and recovery windows before booking."],
      [sourceRef],
    ));
  }

  if (lower.includes("safari")) {
    fits.push(item(
      "family-wildlife-route",
      "Families and private groups combining wildlife and landscapes",
      "interest",
      "The itinerary combines Taman Safari Prigen with the outdoor stops listed in the route.",
      [`Route: ${route}`],
      ["Check each traveler's walking comfort and the daily road-transfer time."],
      [sourceRef],
    ));
  } else if (lower.includes("papuma")) {
    fits.push(item(
      "coast-volcano-route",
      "Travelers combining East Java's coast, waterfalls and volcanoes",
      "interest",
      "The route deliberately combines coastal scenery with inland mountain and waterfall stages.",
      [`Route: ${route}`],
      ["Pack for changing temperatures, wet terrain and early mountain departures."],
      [sourceRef],
    ));
  } else if (lower.includes("tumpak") || lower.includes("madakaripura")) {
    fits.push(item(
      "waterfall-volcano-route",
      "Travelers combining waterfall terrain and volcano landscapes",
      "interest",
      "The itinerary includes both mountain and wet-terrain stages, each with different timing and footwear needs.",
      [`Route: ${route}`],
      ["Bring footwear and clothing suitable for both mountain temperatures and wet waterfall access."],
      [sourceRef],
    ));
  } else {
    fits.push(item(
      "volcano-focused-route",
      "Travelers focused on East Java's volcano landscapes",
      "interest",
      "The principal itinerary stages are built around the volcano experiences named in the route.",
      [`Route: ${route}`],
      ["Prepare for cool pre-dawn conditions and the walking demands stated for each day."],
      [sourceRef],
    ));
  }

  if (lower.includes("ijen")) {
    fits.push(item(
      "ijen-screening-prepared",
      // The screening rule lives in "Mandatory Requirements" on the page (owner decision 2026-11-20, A1);
      // this entry carries the guest's preparation only.
      "Travelers ready for Ijen's entry preparation",
      "accessibility",
      "The Ijen permit is included in the package; guests prepare the two items listed here.",
      [pkg.health_requirements?.requirement_summary || "Ijen health screening is included before the climb."],
      // Passport line: the Ijen permit requirement the Bali contracts' travelerRequirements already state;
      // it applies to the Ijen permit, so every Ijen route carries it (review finding 2026-11-09).
      [
        "Share relevant health information with the medical professional and follow the resulting guidance.",
        "Bring a printed passport copy for the Ijen permit.",
      ],
      [sourceRef, REF.health],
    ));
  }

  fits.push(item(
    "private-accountable-operator",
    "Private groups wanting one accountable operator from pickup to handover",
    "group",
    "A dedicated private vehicle and operating team coordinate the booked journey rather than combining unrelated guests.",
    [
      (pkg.inclusions ?? []).find((v) => /private transport|private vehicle/i.test(v)) || "Private transport is included in the product contract.",
      `Final handover: ${end}`,
    ],
    ["Provide complete pickup, luggage and onward-connection details before the tour."],
    [sourceRef, REF.policy, REF.team],
  ));

  return fits;
}

function buildJourneyResponsibility(pkg, sourceRef) {
  const includesIjen = /ijen/i.test(`${pkg.name} ${(pkg.route ?? []).join(" ")}`);
  const origin = pkg.originCity || pkg.startLocations?.[0] || "the confirmed pickup point";
  const end = pkg.endCity || pkg.endLocations?.[0] || "the confirmed final drop-off";
  const stages = [
    {
      stage: "Pickup and trip start",
      commitment: `JVTO confirms the pickup details in ${origin} and assigns the private transport stated in this product contract.`,
      sourceRefs: [sourceRef],
    },
    {
      stage: "Daily execution",
      commitment: "The JVTO operations team coordinates the booked vehicle, destination sequence, accommodation handovers and the inclusions stated for each day.",
      sourceRefs: [sourceRef, REF.team],
    },
    ...(includesIjen ? [{
      stage: "Ijen health preparation",
      commitment: "JVTO coordinates the required pre-climb screening. Clinical interpretation and the final medical assessment remain with the responsible physician.",
      sourceRefs: [sourceRef, REF.health],
    }] : []),
    {
      stage: "Changed conditions and Plan B",
      commitment: "When official access or operating conditions change, JVTO applies the documented closure and Plan B process and explains the available route or commercial options.",
      sourceRefs: [sourceRef, REF.closure],
    },
    {
      stage: "Final handover",
      commitment: `The operating responsibility continues through the confirmed final handover in ${end}.`,
      sourceRefs: [sourceRef],
    },
  ];
  return {
    summary: "JVTO manages the booked journey as one operating sequence—people, timing, transport, destination coordination, required preparation, changed conditions and final handover.",
    responsibleTeam: includesIjen
      ? "JVTO operations team, assigned drivers and guides, with the responsible physician for clinical assessment before the Ijen climb."
      : "JVTO operations team with the assigned drivers and guides, who run the private vehicle, destination timing, accommodation handovers and the documented Plan B for this itinerary through the final handover.",
    stages,
    proofLinks: [
      { label: "Verify JVTO", href: "/verify-jvto" },
      { label: "Meet the operating team", href: "/why-jvto/our-team" },
      { label: "Booking, payment and cancellation policy", href: "/policy/booking-payment-cancellation" },
    ],
  };
}

const files = (await readdir(PRODUCTS_DIR)).filter((name) => name.endsWith(".product-contract.json")).sort();
const report = [];
for (const file of files) {
  const fullPath = path.join(PRODUCTS_DIR, file);
  const pkg = JSON.parse(await readFile(fullPath, "utf8"));
  const sourceRef = `2-product-and-commercial-core/tour-products/${file}`;
  // One effort level: the hardest destination module on the route (derive-tour-pdp-fields.mjs),
  // not a hand label. Found 2026-11-09: 13 Ijen/Tumpak Sewu trips said "moderate".
  if (pkg.difficulty?.overall) pkg.physicalDifficulty = pkg.difficulty.overall;
  pkg.audienceFit = buildAudienceFit(pkg, sourceRef);
  pkg.journeyResponsibility = buildJourneyResponsibility(pkg, sourceRef);
  pkg.marketing ??= {};
  pkg.marketing.perfectFor = pkg.audienceFit.map((entry) => entry.label);
  pkg.marketing.safetyPositioning = /ijen/i.test(`${pkg.name} ${(pkg.route ?? []).join(" ")}`)
    ? "JVTO provides the route equipment listed in this contract and follows official access or closure instructions."
    : "JVTO coordinates the private vehicle, destination timing and local access required by this itinerary, and applies the documented Plan B process when official access or operating conditions change.";
  report.push({ slug: pkg.slug, audienceIds: pkg.audienceFit.map((entry) => entry.audienceId) });
  if (WRITE) await writeFile(fullPath, `${JSON.stringify(pkg, null, 2)}\n`);
}

console.log(JSON.stringify({ mode: WRITE ? "write" : "dry-run", productCount: report.length, products: report }, null, 2));
