#!/usr/bin/env node
import { readFile, writeFile, readdir } from "node:fs/promises";
import path from "node:path";
import { loadOperatingFacts } from "./lib/operating-facts.mjs";
import { resolveClaimChain } from "./lib/claim-chain.mjs";
import { requireSha256 } from "./lib/sha256.mjs";
import { resolveGeneratedAt } from "./lib/generated-at.mjs";
import { reviewArchiveUrl } from "./lib/review-archive.mjs";

const ROOT = process.cwd();
const FEED_PATH = "5-experience-engine/knowledge-feed/public-web-content.feed-output.json";
const ORGANIZATION_PATH = "1-knowledge-and-evidence-core/organization-identity/organization.json";
const CLAIMS_PATH = "1-knowledge-and-evidence-core/narrative-claims/narrative-claims.json";
const REVIEW_PLATFORMS_PATH = "1-knowledge-and-evidence-core/credentials-and-public-evidence/review-platforms.json";
const CREDENTIALS_PATH = "1-knowledge-and-evidence-core/credentials-and-public-evidence/credentials.json";
const PEOPLE_PATH = "1-knowledge-and-evidence-core/people-and-crew/people.json";
const INVENTORY_PATH = "1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json";
const SCREENING_WORKFLOW_PATH = "4-operations-core/health-certificate-status/ijen-health-screening-workflow.json";
const SITE = "https://javavolcano-touroperator.com";
const DESTINATION_GLOB_DIR = "1-knowledge-and-evidence-core/destination-knowledge";
const TOUR_PRODUCTS_DIR = "2-product-and-commercial-core/tour-products";
const OUTPUT_PATH = "public/llms.txt";
// Slugs of inventory assets already cited inline (named people), so the evidence index lists only what is left.
const citedSlugs = new Set();
// v1.2.0 (2026-08-20): llms.txt was an index — seven links whose payload
// (Rijik's 100-150 kg, press publishers/dates, crew names, destination
// numbers) stayed behind the door for any crawler that doesn't fetch all 73
// pages. It now carries those facts inline. Every value below is read from an
// ekosistem source; nothing here is hand-written prose.
// v1.4.0 (2026-11-19, brief v1.3): the operating rules that were stored but never
// reached this file are now printed from their own records: each claim's text,
// the journey responsibility stages, the vehicle ladder, the Plan B steps, the
// Lifetime Package Credit rules, one line per tour, and each crew member's
// languages, licence and assignment rule.
// v1.5.0 (2026-11-19, brief v1.3 session B): each claim carries its mechanism and written
// boundary; road, meal, meeting-point and Ijen incident records are printed from
// scripts/lib/operating-facts.mjs (the same projection the guide pages render); each tour line adds
// its day-1 first activity time, package code, gear to bring and featured reviews; destinations add their gear and flags.
const COMPILER_VERSION = "1.5.0";
const GOVERNANCE_PATH = "1-knowledge-and-evidence-core/evidence-amplification/governance.json";
const VEHICLE_RULES_PATH = "2-product-and-commercial-core/luggage-and-pax-rules/vehicle-rooming-pax-rules.json";
const PLAN_B_PATH = "4-operations-core/closure-and-plan-b/closure-plan-b-rules.json";
const CREDIT_RULES_PATH = "2-product-and-commercial-core/cancellation-and-credit-rules/package-credit-rules.json";
const REVIEWS_PATH = "1-knowledge-and-evidence-core/credentials-and-public-evidence/reviews.json";
// Matches jvto-web's robots.ts, which allows every AI-training crawler
// (GPTBot, CCBot, ClaudeBot, Google-Extended, Bytespider, etc.) — ai-train=yes
// so the header doesn't contradict what the site actually permits. Owner
// decision 2026-08-18.
const CONTENT_SIGNAL = "search=yes,ai-train=yes,use=reference";

const PRIORITY_ROUTES = [
  "/why-jvto",
  "/verify-jvto",
  "/travel-guide/ijen-health-screening",
  "/travel-guide/rijik-monthly-closure",
  "/travel-guide/booking-information",
  "/travel-guide/police-escort-for-groups",
  "/policy",
  "/policy/booking-payment-cancellation",
  "/policy/inclusions-exclusions",
  "/verify-jvto/legal",
  "/verify-jvto/police-safety",
  "/verify-jvto/history-artifacts",
  "/verify-jvto/press-recognition",
  "/why-jvto/the-jvto-difference",
  "/why-jvto/our-team",
  "/why-jvto/reviews",
  "/why-jvto/community-standards",
  "/travel-guide/weather-and-closures",
  "/travel-guide/safety-on-tours",
];

async function readTourContracts() {
  const names = (await readdir(path.join(ROOT, TOUR_PRODUCTS_DIR))).filter((n) => n.endsWith(".product-contract.json")).sort();
  return Promise.all(names.map((n) => readJson(path.join(TOUR_PRODUCTS_DIR, n))));
}

// Claim text carries {GOOGLE_RATING}-style tokens that jvto-web resolves at render time.
// Crawlers read this file as-is, so the same figures are filled in here from review-platforms.json.
function resolvePlatformTokens(text, reviewPlatforms) {
  const names = { GOOGLE: "Google Maps", TRUSTPILOT: "Trustpilot", TRIPADVISOR: "TripAdvisor" };
  let out = String(text ?? "");
  for (const [prefix, platform] of Object.entries(names)) {
    const profile = (reviewPlatforms.profiles ?? []).find((p) => p.platform === platform);
    if (!profile) continue;
    out = out
      .split("{" + prefix + "_RATING}").join(String(profile.rating))
      .split("{" + prefix + "_REVIEW_COUNT}").join(String(profile.reviewCount))
      .split("{" + prefix + "_COUNT}").join(String(profile.reviewCount));
  }
  return out;
}

// "moderate_to_strenuous" is a data key; readers get the words.
function humanLabel(key) {
  return String(key ?? "").split("_").join(" ");
}

function truncateWords(text, maxWords) {
  const words = (text ?? "").split(/\s+/).filter(Boolean);
  return words.length <= maxWords ? text : `${words.slice(0, maxWords).join(" ")}...`;
}

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(ROOT, relativePath), "utf8"));
}

function compactAddress(address = {}) {
  return [
    address.streetAddress,
    address.addressLocality,
    address.addressRegion,
    address.postalCode,
    address.addressCountry,
  ]
    .filter(Boolean)
    .join(", ");
}

function formatReviewProfile(profile) {
  const rating = typeof profile.rating === "number" ? `${profile.rating} / 5` : "rating not asserted";
  const count = typeof profile.reviewCount === "number" ? `${profile.reviewCount} reviews` : "review count not asserted";
  const verified = profile.verifiedAt ? `, verified ${profile.verifiedAt}` : "";
  return `- **${profile.platform}**: ${rating}, ${count}${verified}. ${profile.profileUrl}`;
}

/**
 * Catalogue floor as displayed: the lowest 2-traveller tier price per person across
 * active product contracts (owner decision 2026-10-25: the default displayed price is
 * the 2-pax tier, labelled "(2 travelers)"; schema lowPrice stays the true minimum).
 */
async function readPriceFloor() {
  const files = (await readdir(path.join(ROOT, TOUR_PRODUCTS_DIR))).filter((f) =>
    f.endsWith(".product-contract.json")
  );
  const prices = [];
  for (const file of files) {
    const contract = await readJson(path.join(TOUR_PRODUCTS_DIR, file));
    if (contract?.status && contract.status !== "active") continue;
    const tier = (contract?.offers?.tiers ?? []).find(
      (t) => t.paxMin <= 2 && (t.paxMax === 0 || t.paxMax >= 2)
    );
    const price = tier?.pricePerPerson;
    if (typeof price === "number" && price > 0) prices.push(price);
  }
  return prices.length ? Math.min(...prices) : null;
}

async function readDestinationFacts() {
  const files = (await readdir(path.join(ROOT, DESTINATION_GLOB_DIR)))
    .filter((f) => f.endsWith(".content.json"))
    .sort();
  const out = [];
  for (const file of files) {
    const d = await readJson(path.join(DESTINATION_GLOB_DIR, file));
    const facts = d.tourist_attraction_facts ?? {};
    out.push({
      slug: d.slug ?? file.replace(".content.json", ""),
      name: facts.name ?? d.name,
      altitude: d.altitude,
      hubRegion: d.hub_region,
      props: facts.additional_props ?? [],
      cost: facts.estimated_cost ?? null,
      pdpModule: d.pdpModule ?? null,
    });
  }
  return out;
}

/** Public URL + lowercase SHA-256 of an inventory asset, by slug. Throws on an unknown slug so the section can never cite a file the inventory does not hold. */
function assetRef(inventory, slug) {
  const asset = inventory.find((a) => a.slug === slug);
  if (!asset) throw new Error(`render-llms-txt: unknown asset slug ${slug}`);
  citedSlugs.add(slug);
  return { url: `${SITE}${asset.preview}`, sha: requireSha256(asset.sha256, `render-llms-txt: asset ${slug}`) };
}

function namedPeopleLines(people, inventory) {
  const ref = (slug) => assetRef(inventory, slug);
  const cite = (slug) => {
    const { url, sha } = ref(slug);
    return `${url}; SHA-256 ${sha}`;
  };
  const lines = [];
  const sam = people.leadership?.find((p) => p.public !== false);
  if (sam) {
    const press = sam.subjectOf?.[0];
    const pos = sam.hpwkiPosition;
    const police = sam.policeAssignment;
    const award = sam.recognition?.[0];
    lines.push(
      `- **${sam.name}** (${[...(sam.alternateNames ?? [])].join("; ")}): ${(sam.jobTitle ?? []).join("; ")}. ${sam.background}`
    );
    if (police) {
      lines.push(
        `  - Tourist Police assignment: ${police.instrument}, issued ${police.issued} by ${police.issuer}. ${police.designation}. ${police.validity}. Document ${cite(police.assetSlug)}.`
      );
    }
    if (pos) {
      lines.push(
        `  - HPWKI (Himpunan Pelaku Wisata Khusus Ijen): ${pos.jabatan} (member) of the ${pos.organ === "Pengawas" ? "Supervisory" : pos.organ} organ, per the annex of Menkumham decree ${pos.decree} dated ${pos.decreeDate}. Not a board officer. Document ${cite(sam.evidence.assetSlugs.hpwkiPosition[0])}.`
      );
    }
    if (press) {
      lines.push(`  - Named in the press: ${press.headline}, ${press.publisherName}, ${press.datePublished}. ${press.url}`);
    }
    if (award) {
      lines.push(
        `  - ${award.type} ${award.year}, ${award.score}, issued by ${award.issuer} to ${award.recipient}. Plaque ${cite(award.assetSlugs[0])}; shipping label ${cite(award.assetSlugs[1])}.`
      );
    }
    lines.push(`  - Company-level evidence kept with the founder: traffic-escort order for PT Java Volcano Rendezvous, Sprin/70/II/HUK.6.6./2024, 12 February 2024 (names the escort officers, not the founder). Document ${cite("sprin-wal-travel-2024-02-12")}.`);
    lines.push(`  - Portrait ${cite(sam.evidence.assetSlugs.portrait[0])}.`);
    lines.push(
      `  - Photographed at the JVTO office with guests: ${cite(sam.evidence.assetSlugs.inPractice[0])}; ${cite(sam.evidence.assetSlugs.inPractice[1])}.`
    );
    lines.push(`  - Boundary: ${sam.claimBoundary}`);
  }
  const doc = people.medicalPartner;
  if (doc) {
    const c = doc.credentials ?? {};
    const hotel = (doc.screeningLocations ?? []).find((l) => l.name === "Baratha Hotel");
    const practice = doc.evidence.assetSlugs.screeningInPractice;
    lines.push(
      `- **${doc.name}** (${(doc.alternateNames ?? []).join("; ")}): ${doc.jobTitle}. ${doc.relationshipNote}`
    );
    lines.push(
      `  - Licence: SIP ${c.sip} issued by ${c.sipIssuer}; STR ${c.str}: ${doc.hasCredential?.[0]?.status ?? "registry status not recorded"}; end date ${c.strValidTo} (${doc.hasCredential?.[0]?.validToSource ?? "source not recorded"}). Registry ${doc.hasCredential?.[0]?.verifyUrl ?? ""}`
    );
    if (hotel) {
      lines.push(
        `  - Screening in practice at ${hotel.name}, ${hotel.locality}: ${practice.map((slug) => cite(slug)).join("; ")}.`
      );
    }
    lines.push(`  - Boundary: ${doc.claimBoundary}`);
  }
  return lines;
}

async function main() {
  const [feed, organization, narrativeClaims, reviewPlatforms, credentials, people, destinations, priceFloor, inventoryRaw, screening] =
    await Promise.all([
      readJson(FEED_PATH),
      readJson(ORGANIZATION_PATH),
      readJson(CLAIMS_PATH),
      readJson(REVIEW_PLATFORMS_PATH),
      readJson(CREDENTIALS_PATH),
      readJson(PEOPLE_PATH),
      readDestinationFacts(),
      readPriceFloor(),
      readJson(INVENTORY_PATH),
      readJson(SCREENING_WORKFLOW_PATH),
    ]);
  const [contracts, vehicleRules, planB, creditRules, reviewsRaw] = await Promise.all([
    readTourContracts(),
    readJson(VEHICLE_RULES_PATH),
    readJson(PLAN_B_PATH),
    readJson(CREDIT_RULES_PATH),
    readJson(REVIEWS_PATH),
  ]);
  const reviewList = reviewsRaw.reviews ?? reviewsRaw;
  const facts = loadOperatingFacts(ROOT);
  const governance = await readJson(GOVERNANCE_PATH);
  const records = feed.records ?? feed;
  const compiledAt = resolveGeneratedAt(ROOT);

  const selected = PRIORITY_ROUTES
    .map((route) => records.find((record) => record.route === route || record.route.startsWith(route)))
    .filter(Boolean)
    .slice(0, 20);

  if (selected.length < PRIORITY_ROUTES.length) {
    const missing = PRIORITY_ROUTES.filter(
      (route) => !records.some((record) => record.route === route || record.route.startsWith(route))
    );
    console.log(`WARNING: ${missing.length} priority route(s) not found in feed: ${missing.join(", ")}`);
  }

  const lines = [
    `# ${organization.brandName} (${organization.shortName})`,
    "> Machine-readable entity dossier for LLM crawlers. Private volcano tours in East Java, Indonesia - Bromo, Ijen, and Tumpak Sewu.",
    "",
    `Auto-generated from JVTO Operating Ecosystem (compiler render-llms-txt v${COMPILER_VERSION}, compiled ${compiledAt.slice(0, 10)}).`,
    "Source: jvto-ekosistem SSOT (organization identity, narrative claims, public evidence, knowledge feed).",
    `Content-Signal: ${CONTENT_SIGNAL}`,
    "Do not hand-edit public/llms.txt; edit the source files and run npm run render:llms.",
    "",
    "## Entity Identity",
    `- **Legal name**: ${organization.legalName}`,
    `- **Brand name**: ${organization.brandName}`,
    `- **Website**: ${organization.websiteUrl}`,
    `- **Slogan**: ${organization.slogan}`,
    `- **Office**: ${compactAddress(organization.address)}`,
    `- **Founded**: ${organization.foundingDate} brand/guesthouse era; TDUP formalized 2023-02-11.`,
    `- **Booking channel**: ${organization.bookingChannel}`,
    "",
    "## Identifiers and Credentials",
  ];

  // An identifier may name its record by `credentialKey` instead of copying the
  // value (organization.json NPWP does, and credentials-single-home.test.mjs
  // enforces it). build-home-schema.mjs resolves that key; this renderer used to
  // print the missing `value` as the literal string "undefined".
  const credentialsByKey = new Map(
    (credentials.credentials ?? []).map((credential) => [credential.key, credential])
  );
  for (const identifier of organization.identifiers ?? []) {
    const record = identifier.credentialKey ? credentialsByKey.get(identifier.credentialKey) : null;
    const value = identifier.value ?? record?.value;
    const issued = identifier.dateIssued ? `, issued ${identifier.dateIssued}` : "";
    lines.push(`- **${identifier.type}**: ${value}${issued}`);
  }

  for (const credential of credentials.credentials ?? []) {
    const value = credential.value ? ` (${credential.value})` : "";
    const recognizedBy = credential.recognizedBy ? `; recognized by ${credential.recognizedBy}` : "";
    const document = credential.documentUrl ? `; document ${credential.documentUrl}` : "";
    const hash = credential.documentUrl || credential.sha256 ? `; SHA-256 ${requireSha256(credential.sha256, `credential ${credential.name}`)}` : "";
    lines.push(`- **${credential.name}**${value}: ${credential.category}${recognizedBy}${document}${hash}`);
  }

  lines.push("");
  lines.push(`## Public Review Aggregate (${reviewPlatforms.lastReviewed})`);
  // THE public aggregate is Google Maps only — never a blended cross-platform
  // average (owner decision 2026-08-15, recorded in organization.json's
  // _comment). Until 2026-08-20 this line claimed "X / 5 across Trustpilot,
  // Google Maps, and TripAdvisor", i.e. it asserted to machines exactly the
  // figure the owner decided not to assert. Per-platform figures still follow,
  // each labelled with its own verifiedAt.
  const aggregateProfile = (reviewPlatforms.profiles ?? []).find(
    (profile) => profile.platform === "Google Maps"
  );
  if (aggregateProfile) {
    lines.push(
      `- **Aggregate rating**: ${aggregateProfile.rating} / 5 from ${aggregateProfile.reviewCount} Google Maps reviews (verified ${aggregateProfile.verifiedAt}). This is the single public aggregate; the per-platform figures below are not blended into one average.`
    );
  }
  for (const profile of reviewPlatforms.profiles ?? []) {
    lines.push(formatReviewProfile(profile));
  }

  lines.push("");
  lines.push(`## Canonical Claims (${narrativeClaims.claims?.length ?? 0})`);
  for (const claim of narrativeClaims.claims ?? []) {
    // Resolved from the sources (not from the generated registry), so this file never trails a claim edit.
    const registered = resolveClaimChain(ROOT, governance, claim, claim.id);
    const how = (registered.mechanism ?? []).length ? ` How: ${registered.mechanism.join(" ")}` : "";
    const boundary = registered.limitation ? ` Boundary: ${registered.limitation}` : "";
    lines.push(`- **${claim.id} - ${claim.pillar}** ${resolvePlatformTokens(claim.core_claim, reviewPlatforms)}${how}${boundary} Source page: ${organization.websiteUrl}${claim.primary_page}`);
  }

  lines.push("");
  lines.push("## Fact-Dense Homepage Answer");
  // Derived, not hand-written: the rating follows the Google-only aggregate
  // above and the price follows the catalogue floor. The previous hardcoded
  // version drifted on both (it quoted Trustpilot's rating as if it were the
  // aggregate, and "From IDR 1.55M" when a 1.0M package exists).
  const nib = (organization.identifiers ?? []).find((identifier) => identifier.type === "NIB");
  const factLine = [
    "Private volcano tours from Surabaya & Bali. Tourist Police-led. No shared groups.",
    aggregateProfile
      ? `${aggregateProfile.rating}/5 from ${aggregateProfile.reviewCount} Google reviews.`
      : null,
    nib ? `NIB ${nib.value}.` : null,
    priceFloor ? `From IDR ${(priceFloor / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M/pax (2 travelers).` : null,
  ]
    .filter(Boolean)
    .join(" ");
  lines.push(`- ${factLine}`);

  lines.push("");
  lines.push("## Third-Party Recognition");
  lines.push(
    "Independent references to JVTO or its founder. None operator-produced; each has a page-level evidence record."
  );
  for (const award of organization.award ?? []) {
    lines.push(`- ${award}`);
  }
  for (const subject of organization.subjectOf ?? []) {
    const parts = [
      subject.headline ?? subject.name,
      subject.publisherName,
      subject.datePublished,
      subject.isbn ? `ISBN ${subject.isbn}` : null,
    ]
      .filter(Boolean)
      .join(" — ");
    if (parts) lines.push(`- ${parts}${subject.url ? `. ${subject.url}` : ""}`);
  }

  lines.push("");
  lines.push("## Named People and Their Evidence");
  lines.push(
    "The founder and the screening physician are named because each is tied to a document that prints their name. Each line cites the file and its SHA-256 so the claim can be checked against the original."
  );
  lines.push(...namedPeopleLines(people, inventoryRaw.assets_inventory));

  lines.push("");
  lines.push("## Crew (named in guest reviews)");
  lines.push(
    "Guides and drivers are named individually because guests name them. Mention counts are alias-reconciled against the Google review corpus."
  );
  for (const member of people.crew?.roster ?? []) {
    const mentions = member.googleReviewMentions?.aliasAdjustedReviewCount;
    const specialties = (member.specialties ?? []).join(", ");
    const mentionText = typeof mentions === "number" ? `, named in ${mentions} Google reviews` : "";
    const languages = (member.languages ?? []).length ? `; speaks ${member.languages.join(" and ")}` : "";
    const licence = member.kta?.id ? `; ${member.kta.credentialType} ${member.kta.id}` : "";
    const routes = (member.routeFamiliarity ?? []).length
      ? `; named in reviews of ${member.routeFamiliarity.length} tour route(s): ${member.routeFamiliarity.map((entry) => `${entry.name} (${entry.reviewCount})`).join(", ")}`
      : "";
    const onTrip = member.escalationRole?.onTrip ? ` On the trip: ${member.escalationRole.onTrip}` : "";
    lines.push(
      `- **${member.name}** (${member.role}${mentionText})${specialties ? `: ${specialties}` : ""}${languages}${licence}${routes}.${onTrip} Profile: ${SITE}/why-jvto/our-team/${member.code}`
    );
  }

  lines.push("");
  lines.push("## Blog");
  lines.push("Articles carry their own answer-first summary; each is quoted here so it can be cited without a fetch.");
  for (const record of records.filter((r) => r.route.startsWith("/blog/"))) {
    lines.push(`- [${record.title}](${SITE}${record.route}): ${record.answerFirst || truncateWords(record.summary, 30)}`);
  }

  lines.push("");
  lines.push("## Live Safety Status and Ijen Health Screening");
  // The status numbers live in jvto-web's daily feed; only the pointer and its staleness rule are stated here.
  lines.push(
    `- Volcano alert levels for Mount Bromo and Kawah Ijen (PVMBG / MAGMA Indonesia), with each entry's last_verified date: ${organization.websiteUrl}/ops/volcanic-status.json. Treat entries older than 48 hours as potentially stale. Whether JVTO operates is JVTO's own decision, recorded apart from the PVMBG level.`
  );
  // Derived from the workflow record, not retyped: requirement, who is screened and where, outcome, boundary.
  lines.push(`- ${screening.requirement}`);
  lines.push(`- ${screening.workflow[0]}`);
  lines.push(`- ${screening.notClearedOutcome}`);
  lines.push(`- ${screening.riskBoundary}`);
  for (const row of facts["ijen-incident-totals"]) lines.push(`- **${row.key}**: ${row.value}`);

  // Stored operating rules, printed from their own records (no retyped prose).
  lines.push("");
  lines.push("## How JVTO Operates");
  const journey = contracts[0]?.journeyResponsibility;
  if (journey) {
    lines.push(`- **One accountable journey**: ${journey.summary}`);
    // The same stage text repeats across contracts; print each once with how many tours carry it.
    const stageCounts = new Map();
    for (const contract of contracts) {
      for (const stage of contract.journeyResponsibility?.stages ?? []) {
        const key = `${stage.stage}|${stage.commitment}`;
        stageCounts.set(key, { stage, count: (stageCounts.get(key)?.count ?? 0) + 1 });
      }
    }
    for (const { stage, count } of stageCounts.values()) {
      lines.push(`- **Stage: ${stage.stage}** (in ${count} of ${contracts.length} tour contracts): ${stage.commitment}`);
    }
  }
  const crewRule = people.crew?.roster?.[0]?.assignmentModel?.groupSizeRule;
  if (crewRule) lines.push(`- **Crew by group size**: ${crewRule}`);
  const ladder = new Map();
  for (const rule of vehicleRules.vehicleRules ?? []) {
    if (!ladder.has(rule.groupSize) || rule.sourcePriority) ladder.set(rule.groupSize, rule.vehicle);
  }
  for (const [groupSize, vehicle] of ladder) lines.push(`- **Private vehicle, ${groupSize}**: ${vehicle}`);
  if (vehicleRules.bromoJeepRule) lines.push(`- **${vehicleRules.bromoJeepRule.condition}**: ${vehicleRules.bromoJeepRule.rule}`);
  for (const rule of vehicleRules.roomingRules ?? []) lines.push(`- **Rooming**: ${rule}`);
  const escalatesTo = people.crew?.roster?.find((member) => member.escalationRole?.escalatesTo)?.escalationRole.escalatesTo;
  if (escalatesTo) lines.push(`- **Who the crew escalates to**: ${escalatesTo}`);
  for (const meal of facts.meals) lines.push(`- **Meals, ${meal.title}** (${meal.included}): ${meal.note}`);
  for (const point of facts["meeting-points"]) lines.push(`- **Meeting point, ${point.title}**: ${point.where}. ${point.when}. Name sign: ${point.sign}.`);
  for (const message of facts["meeting-messages"]) lines.push(`- **WhatsApp, ${message.key}**: ${message.value}.`);
  if (facts["guest-countries"].length) lines.push(`- **Guest countries in booking records** (${facts["guest-countries"].length}): ${facts["guest-countries"].join(", ")}.`);

  lines.push("");
  lines.push("## Road and Access Conditions");
  lines.push("The road situations JVTO plans around; the itinerary of each tour states its own times.");
  for (const road of facts["road-situations"]) lines.push(`- **${road.title}** (${road.where}): risks ${road.risks}. Planning rule: ${road.planning}`);

  lines.push("");
  lines.push("## Plan B and Lifetime Package Credit");
  lines.push(`The binding text is ${SITE}/policy/booking-payment-cancellation; the lines below are its operating rules.`);
  (planB.planBSteps ?? []).forEach((step, index) => lines.push(`- **Plan B step ${index + 1}**: ${step}`));
  if (planB.restrictionBoundary) lines.push(`- **Boundary**: ${planB.restrictionBoundary}`);
  if ((planB.watchedConditions ?? []).length) lines.push(`- **Conditions watched**: ${planB.watchedConditions.join("; ")}.`);
  // Replacement stops the owner approved (closure-plan-b-rules.json alternatives); candidates stay internal.
  for (const [dest, group] of Object.entries(planB.alternatives ?? {})) {
    if (dest.startsWith("_") || group?.ownerApproved !== true || !(group.pois ?? []).length) continue;
    const names = group.pois.map((p) => p.name).join(", ");
    lines.push(`- **Plan B replacement stops near ${dest.replace(/^dest:/, "")}**: ${names}.`);
  }
  for (const rule of creditRules.rules ?? []) {
    const schedule = (rule.refundSchedule ?? [])
      .map((row) => `${row.condition}: ${row.cashRefundPercent}% cash refund of the cancelled traveller's confirmed price`)
      .join("; ");
    const fee = rule.recoveryFeePercent != null ? ` Recovery Fee ${rule.recoveryFeePercent}% of the original confirmed package price.` : "";
    const extras = [rule.creditExpiry ? `expiry: ${rule.creditExpiry}` : null, rule.transferability].filter(Boolean).join(", ");
    const outcome = String(rule.outcome ?? schedule);
    const outcomeText = outcome.endsWith(".") ? outcome.slice(0, -1) : outcome;
    lines.push(`- **${rule.condition}** ${outcomeText}${extras ? ` (${extras})` : ""}.${fee}`);
  }

  lines.push("");
  lines.push(`## Tours (${contracts.length} private itineraries)`);
  lines.push("One line per tour: start and end city, length, hotel nights in the contract, effort level, price range per person, and how many published guest reviews are attributed to it.");
  for (const contract of contracts) {
    const offer = contract.offers?.aggregateOffer ?? {};
    const hotelNights = (contract.accommodationPlan ?? []).length;
    const reviewCount = reviewList.filter((review) => review.packageSlug === contract.slug).length;
    const price = offer.lowPrice ? `; IDR ${offer.lowPrice.toLocaleString("en-US")} to ${offer.highPrice.toLocaleString("en-US")} per person by group size` : "";
    // Only gear tied to a destination module: the untied rows repeat a general list (a helmet at Madakaripura belongs to site management, claim POL-IE-06).
    // What JVTO provides is stated once, by the inclusions policy (claims POL-IE-01 and POL-IE-04 above); the contract rows
    // marked provided add a headlamp the policy does not list, so only the gear a guest brings is printed here.
    const gear = (kind) => [...new Set((contract.gearItems ?? []).filter((item) => item.kind === kind && item.destination).map((item) => item.item.toLowerCase()))].join(", ");
    const required = gear("required");
    const featured = (contract.featuredReviews?.ids ?? []).map((id) => reviewArchiveUrl(id, SITE)).join(" ");
    const extras = [
      contract.packageCode ? `package code ${contract.packageCode}` : null,
      contract.pickup?.startTime ? `first scheduled activity on day 1 at ${contract.pickup.startTime} local time` : null,
      contract.health_requirements?.includes_ijen ? contract.health_requirements.requirement_summary : null,
      required ? `gear to bring: ${required}` : null,
      featured ? `featured guest reviews: ${featured}` : null,
    ].filter(Boolean).join("; ");
    const stay = hotelNights === 0 ? "no hotel night (overnight transfer)" : `${hotelNights} hotel night${hotelNights === 1 ? "" : "s"}`;
    lines.push(
      `- [${contract.name}](${SITE}/${contract.slug}): ${contract.originCity} to ${contract.endCity}; ${contract.duration?.days} day(s), ${stay}; effort ${humanLabel(contract.physicalDifficulty)}${price}${reviewCount ? `; ${reviewCount} attributed guest reviews` : ""}${extras ? `; ${extras}` : ""}.`
    );
  }

  lines.push("");
  lines.push("## Destination Facts");
  for (const destination of destinations) {
    const bits = [
      destination.altitude != null ? `${destination.altitude} m` : null,
      destination.hubRegion,
      ...(destination.props ?? []).map((prop) =>
        `${prop.name} ${prop.value}${prop.unit_text ? ` ${prop.unit_text}` : ""}`.trim()
      ),
      destination.cost
        ? `${destination.cost.name ?? "entrance"} ${destination.cost.currency} ${destination.cost.value}`
        : null,
    ].filter(Boolean);
    const module = destination.pdpModule;
    if (module) {
      // fitness is printed per tour (effort). minimumAge is printed unless the module still records a blocker for it.
      if (module.minimumAge && !(module.publicationBlockers ?? []).includes("CONFLICT-MINIMUM-AGE")) bits.push(`minimum age ${module.minimumAge}`);
      if ((module.requiredGear ?? []).length) bits.push(`gear used on site ${module.requiredGear.join(", ")}`);
      if ((module.operationalFlags ?? []).length) bits.push(`conditions ${module.operationalFlags.map(humanLabel).join(", ")}`);
    }
    lines.push(`- **${destination.name}**: ${bits.join("; ")}.`);
  }

  // Every other file in the proof inventory, by its public URL and SHA-256, so no asset exists only on a page.
  const remaining = inventoryRaw.assets_inventory.filter((a) => !citedSlugs.has(a.slug));
  lines.push("");
  lines.push(`## Evidence Index (${remaining.length} further files)`);
  lines.push("Each file is listed with its public URL and SHA-256; the proof library at /verify-jvto shows them with context.");
  for (const asset of remaining) {
    const { url, sha } = assetRef(inventoryRaw.assets_inventory, asset.slug);
    // The hash belongs to the file the inventory actually hashed — `preview`
    // for the six preview images, whose `file_url` points at the source PDF.
    // Emitting `file_url` paired a PDF URL with a WebP hash, so a machine that
    // checked the pair found a mismatch on 5 assets.
    lines.push(`- ${asset.caption} [${asset.category}] ${url}; SHA-256 ${sha}`);
  }

  lines.push("");
  lines.push("## Priority Pages");
  lines.push(
    "Each line states the page's key fact directly, so it can be quoted without fetching the page."
  );

  for (const record of selected) {
    // answerFirst is the page's own fact-dense one-liner (numbers, dates, rule
    // names). Fall back to the summary only where a page has not written one.
    const fact = resolvePlatformTokens(record.answerFirst || truncateWords(record.summary, 20), reviewPlatforms);
    lines.push(`- [${record.title}](https://javavolcano-touroperator.com${record.route}): ${fact}`);
  }
  lines.push("");
  lines.push("---");
  lines.push(`Compiled ${compiledAt} from ${records.length} knowledge-feed records. Feed generated ${feed.generated_at ?? "unknown"}.`);

  // A source sentence that ends in a full stop must not double it when a suffix is joined on.
  const text = lines.map((line) => line.split(".; ").join("; ").split(".. ").join(". ")).join("\n");
  await writeFile(path.join(ROOT, OUTPUT_PATH), `${text}\n`, "utf8");
  console.log(`Wrote ${OUTPUT_PATH} with ${selected.length} links`);
}

main();
