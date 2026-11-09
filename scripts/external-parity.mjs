// External parity: compare what JVTO's external profiles show against the SSOT,
// then render paste-ready draft copy per channel from the same SSOT.
//
//   node scripts/external-parity.mjs                 diff + drafts from the newest snapshot
//   node scripts/external-parity.mjs --probe         also record the live HTTP status of each channel URL
//   node scripts/external-parity.mjs --check         render in memory, fail if a committed draft differs
//
// Reads only. Nothing here posts to, logs in to, or edits any platform. Posting a draft
// is a manual owner step that rides the same approval gate as a push to main.
//
// Snapshot: state/external-parity/snapshot-<date>.json holds what each public profile
// showed on <date>. Trustpilot, TripAdvisor and GetYourGuide answer scripted fetches with
// HTTP 403, so the snapshot is captured in a browser and committed; this script diffs it.
//
// Outputs:
//   state/external-parity/diff-<date>.json
//   5-experience-engine/evidence-amplification/external-drafts/<channel>.md

import { readFile, readdir, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const STATE_DIR = path.join(ROOT, "state", "external-parity");
const DRAFT_DIR = path.join(ROOT, "5-experience-engine", "evidence-amplification", "external-drafts");
const readJson = async (rel) => JSON.parse(await readFile(path.join(ROOT, rel), "utf8"));

// Strings that must never appear in a public JVTO profile. The list is shared with
// scripts/test/external-drafts.test.mjs; governance.json prohibitedWording and
// external-profile-copy prohibited are added at load time.
export const RETIRED_STRINGS = ["2016", "2019", "based in Surabaya", "0220001393513"];

// Locked positioning term (owner 2026-11-09): never reworded, always next to its evidence.
export const POLICE_TERM = "Tourist Police-Led";

// Wording that is not prohibited by governance.json but contradicts the plan's
// "no superlatives, mechanism instead of adjectives" rule (plan §0, BP L95).
const SUPERLATIVE_MARKERS = [
  "only expedition", "singular anomaly", "local legends", "impeccable", "rigorous infrastructure",
  "the best", "trustworthy way", "guarantee",
];

export async function loadSsot() {
  const [copy, org, platforms, governance, people, police, sop, policy, contact] = await Promise.all([
    readJson("5-experience-engine/evidence-amplification/external-profile-copy.output.json"),
    readJson("1-knowledge-and-evidence-core/organization-identity/organization.json"),
    readJson("1-knowledge-and-evidence-core/credentials-and-public-evidence/review-platforms.json"),
    readJson("1-knowledge-and-evidence-core/evidence-amplification/governance.json"),
    readJson("1-knowledge-and-evidence-core/people-and-crew/people.json"),
    readJson("1-knowledge-and-evidence-core/credentials-and-public-evidence/police-authority.json"),
    readJson("1-knowledge-and-evidence-core/health-and-safety-rules/ijen-screening-sop.json"),
    readFile(path.join(ROOT, "1-knowledge-and-evidence-core/policies/booking-payment-cancellation.source.json"), "utf8"),
    readJson("1-knowledge-and-evidence-core/contact/index.source.json"),
  ]);
  const hours = contact.content?.payload?.schemaFacts?.openingHours;
  if (!hours?.opens || !hours?.closes) throw new Error("contact/index.source.json: schemaFacts.openingHours missing");

  const id = (type) => org.identifiers.find((x) => x.type === type)?.value;
  const nib = id("NIB");
  const ahu = id("AHU");
  if (!nib || !ahu) throw new Error("organization.json identifiers: NIB or AHU missing");

  const sprin = (police.name.match(/Sprin\/[0-9]+\/[A-Z]+\/[0-9]{4}/) ?? [])[0];
  if (!sprin) throw new Error("police-authority.json: assignment order not found in name");

  // The policy sentence in the drafts is only allowed while the policy source still says it.
  for (const needle of ["20% deposit", "48 hours", "Lifetime Package Credit"]) {
    if (!policy.includes(needle)) throw new Error(`booking-payment-cancellation.source.json no longer contains "${needle}"`);
  }

  // Owner rule 2026-11-09: the positioning term is used exactly as the website shows it
  // (organization.json siteTrustTiles[id=police].label), with the Sprin order beside it.
  const policeTile = (org.siteTrustTiles ?? []).find((t) => t.id === "police");
  if (policeTile?.label !== POLICE_TERM) throw new Error(`organization.json siteTrustTiles[police].label is not "${POLICE_TERM}"`);
  if (!policeTile.text.includes(sprin)) throw new Error("siteTrustTiles[police].text no longer names the Sprin order");

  const leader = people.leadership[0];
  const site = copy.criticalFacts.website.replace(/\/$/, "");
  const a = org.address;
  const prohibited = [
    ...RETIRED_STRINGS,
    ...Object.values(governance.prohibitedWording).flat(),
    ...(copy.prohibited ?? []),
  ];

  return {
    copy,
    brand: copy.criticalFacts.brand,
    legalName: copy.criticalFacts.legalEntity,
    hours: `${hours.opens}–${hours.closes} WIB`,
    hoursOpens: hours.opens,
    site,
    proof: copy.criticalFacts.proofLibrary,
    serviceArea: copy.criticalFacts.serviceArea,
    nib,
    ahu,
    foundingYear: org.foundingDate,
    address: `${a.streetAddress}, ${a.addressLocality} ${a.postalCode}, East Java, Indonesia`,
    addressLocality: a.addressLocality,
    street: a.streetAddress,
    phone: org.telephone,
    email: org.email,
    sameAs: org.sameAs,
    platforms: platforms.profiles,
    leaderName: leader.name,
    sprin,
    policeUnit: "POLPAR Bondowoso",
    physician: people.medicalPartner.name,
    sopId: sop.id,
    publishedCrew: people.crew.roster,
    unpublishedCrew: (people.crew.unpublished ?? []).map((x) => x.name),
    prohibited,
    routes: {
      team: `${site}/why-jvto/our-team`,
      screening: `${site}/travel-guide/ijen-health-screening`,
      police: `${site}/verify-jvto/police-safety`,
      legal: `${site}/verify-jvto/legal`,
      policy: `${site}/policy/booking-payment-cancellation`,
      isic: `${site}/isic/student-package`,
      closures: `${site}/travel-guide/weather-and-closures`,
    },
  };
}

// ---------- diff ----------

const digits = (s) => String(s ?? "").replace(/[^0-9]/g, "").replace(/^62/, "0");
const norm = (s) => String(s ?? "").toLowerCase().replace(/^pt\.?\s*/, "pt ").replace(/\s+/g, " ").trim();
const allText = (ch) => Object.values(ch.texts ?? {}).join("\n");
const row = (fact, live, ssot, status, action) => ({ fact, live, ssot, status, action });

function factRows(name, ch, s) {
  if (ch.status !== "observed") {
    return [row("all", null, null, "not_observable", `Snapshot unavailable: ${ch.reason}`)];
  }
  const f = ch.fields ?? {};
  const text = allText(ch);
  const lower = text.toLowerCase();
  const rows = [];
  const draft = `paste external-drafts/${name}.md`;

  // Legal name
  const liveLegal = f.legalName ?? (text.includes(s.legalName) ? s.legalName : null);
  rows.push(liveLegal
    ? row("legalName", liveLegal, s.legalName, norm(liveLegal) === norm(s.legalName) ? "match" : "mismatch",
      norm(liveLegal) === norm(s.legalName) ? "none" : `set legal name to "${s.legalName}"`)
    : row("legalName", null, s.legalName, "missing", `${draft} (names ${s.legalName})`));

  // NIB
  const liveNib = f.registrationNumber ?? (text.match(/[0-9]{13}/) ?? [])[0] ?? null;
  rows.push(row("nib", liveNib, s.nib,
    liveNib === s.nib ? "match" : liveNib ? "mismatch" : "missing",
    liveNib === s.nib ? "none" : `${draft} (names NIB/TDUP ${s.nib})`));

  // Address / location
  const liveAddr = f.address ?? null;
  const addrOk = liveAddr && liveAddr.includes("Khairil Anwar") && liveAddr.includes("102") && liveAddr.includes(s.addressLocality);
  rows.push(row("address", liveAddr, s.address, liveAddr ? (addrOk ? "match" : "mismatch") : "missing",
    liveAddr ? (addrOk ? "none" : `correct address to ${s.address}`) : `add address ${s.address} where the platform allows`));
  if (f.location || f.listingGeo) {
    const loc = [f.location, f.listingGeo].filter(Boolean).join(" | ");
    const ok = loc.includes(s.addressLocality) && !/surabaya/i.test(loc);
    rows.push(row("location", loc, `${s.addressLocality} (departures from Surabaya and Bali)`, ok ? "match" : "mismatch",
      ok ? "none" : `ask the platform to move the listing from Surabaya to ${s.addressLocality}; keep Surabaya only as a departure point`));
  }

  // Contact
  if (f.phone !== undefined || name === "google-business-profile" || name === "trustpilot") {
    const ok = digits(f.phone) === digits(s.phone);
    rows.push(row("phone", f.phone ?? null, s.phone, f.phone ? (ok ? "match" : "mismatch") : "missing", ok ? "none" : `set phone ${s.phone}`));
  }
  if (f.email !== undefined) {
    const ok = norm(f.email) === norm(s.email);
    rows.push(row("email", f.email, s.email, ok ? "match" : "mismatch", ok ? "none" : `set email ${s.email}`));
  }
  if (f.website !== undefined) {
    const ok = s.site.includes(String(f.website).replace(/^https?:\/\//, "").replace(/\/$/, ""));
    rows.push(row("website", f.website, s.site, ok ? "match" : "mismatch", ok ? "none" : `set website ${s.site}`));
  }

  if (f.hours !== undefined) {
    const opens = s.hoursOpens.replace(/^0/, "");
    const liveHours = f.hours.replace(/\./g, ":");
    const ok = new RegExp(`(^|[^0-9])(${opens}|${s.hoursOpens})`).test(liveHours) && !/12:00 AM/i.test(liveHours);
    rows.push(row("hours", f.hours, `${s.hours} office/WhatsApp; on-tour support 24/7`, ok ? "match" : "mismatch",
      ok ? "none" : `set opening hours to ${s.hours}`));
  }

  // Service area
  const areaHit = /east java/i.test(text) || /bondowoso/i.test(f.location ?? "");
  rows.push(row("serviceArea", areaHit ? "East Java named" : "not stated", s.serviceArea, areaHit ? "match" : "missing",
    areaHit ? "none" : `${draft} (states ${s.serviceArea})`));

  // Positioning: prohibited wording + superlatives + unpublished crew + mixed rating totals
  const hits = [...s.prohibited, ...SUPERLATIVE_MARKERS].filter((p) => lower.includes(p.toLowerCase()));
  const crewHits = s.unpublishedCrew.filter((n) => new RegExp(`\\b${n}\\b`).test(text));
  const mixedTotal = (text.match(/[0-9]{3}\+? reviews/) ?? [])[0];
  const googleCount = s.platforms.find((p) => p.platform === "Google Maps")?.reviewCount;
  const posIssues = [
    ...hits.map((h) => `wording "${h}"`),
    ...crewHits.map((n) => `names unpublished crew member ${n} (people.json rendered:false)`),
    ...(mixedTotal && googleCount && !mixedTotal.startsWith(String(googleCount)) ? [`review total "${mixedTotal}" is not a single-platform count (public rating = Google Maps only)`] : []),
  ];
  if (text && !text.includes(s.legalName) && !text.includes(s.nib) && !text.includes("/verify-jvto")) {
    posIssues.push("generic copy: names no responsible company, registration number or proof link");
  }
  if (/himpunan pramuwisata/i.test(text)) posIssues.push(`HPWKI expanded as "Himpunan Pramuwisata Khusus Kawah Ijen"; SSOT name is "Himpunan Pelaku Wisata Khusus Ijen"`);
  rows.push(row("positioning", text ? `${text.slice(0, 160)}…` : null, s.copy.descriptions.standard,
    !text ? "missing" : posIssues.length ? "mismatch" : "match",
    !text ? draft : posIssues.length ? `${draft}; removes: ${posIssues.join("; ")}` : "none"));

  // Proof links
  const links = [text, ...Object.values(ch.texts ?? {})].join(" ");
  const hasProof = links.includes("/verify-jvto");
  const badLinks = (links.match(/https?:\/\/javavolcano-touroperator\.com\/about[^\s"]*/g) ?? []);
  rows.push(row("proofLinks", hasProof ? "/verify-jvto linked" : badLinks.length ? badLinks.join(" ") : "none", s.proof,
    hasProof && !badLinks.length ? "match" : "missing",
    hasProof && !badLinks.length ? "none" : `${draft} (links ${s.proof}${badLinks.length ? "; /about only redirects to /why-jvto/our-story" : ""})`));

  // Years
  const years = [...new Set(text.match(/\b20[0-9]{2}\b/g) ?? [])];
  const badYears = years.filter((y) => RETIRED_STRINGS.includes(y));
  rows.push(row("years", years.length ? years.join(", ") : "none stated", `${s.foundingYear} brand era; 2023 TDUP/AHU; no incorporation year`,
    badYears.length ? "mismatch" : "match", badYears.length ? `remove ${badYears.join(", ")}` : "none"));

  // Rating (platform-shown value vs review-platforms.json)
  const platformName = { "google-business-profile": "Google Maps", trustpilot: "Trustpilot", tripadvisor: "TripAdvisor" }[name];
  const p = s.platforms.find((x) => x.platform === platformName);
  if (p && f.rating !== undefined) {
    const same = Number(p.rating) === Number(f.rating) && Number(p.reviewCount) === Number(f.reviewCount);
    const roundOnly = !same && p.reviewCount === f.reviewCount && Math.abs(p.rating - f.rating) <= 0.05;
    rows.push(row("rating", `${f.rating} / ${f.reviewCount}`, `${p.rating} / ${p.reviewCount} (verifiedAt ${p.verifiedAt})`,
      same || roundOnly ? "match" : "stale_ssot",
      same ? "none" : roundOnly ? "none (platform rounds the display)" :
        `refresh review-platforms.json ${platformName}: ${f.rating} / ${f.reviewCount}, verifiedAt ${ch.capturedAt ?? "snapshot date"}${platformName === "Google Maps" ? " (or let the daily Google sync do it)" : ""}`));
  }
  return rows;
}

export function buildDiff(snapshot, s) {
  const channels = {};
  for (const [name, ch] of Object.entries(snapshot.channels)) {
    const rows = factRows(name, { ...ch, capturedAt: snapshot.capturedAt }, s);
    channels[name] = {
      url: ch.url,
      status: ch.status,
      ...(ch.httpProbe ? { httpProbe: ch.httpProbe } : {}),
      inSameAs: s.sameAs.some((u) => u.replace(/^https?:\/\/(www\.)?/, "") === ch.url.replace(/^https?:\/\/(www\.)?/, "")),
      notObserved: ch.notObserved ?? [],
      facts: rows,
      counts: rows.reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] ?? 0) + 1 }), {}),
    };
  }
  return {
    schema_version: "jvto/external-parity-diff/v1",
    snapshotDate: snapshot.capturedAt,
    snapshotMethod: snapshot.method,
    sourceOfTruth: [
      "5-experience-engine/evidence-amplification/external-profile-copy.output.json",
      "1-knowledge-and-evidence-core/organization-identity/organization.json",
      "1-knowledge-and-evidence-core/credentials-and-public-evidence/review-platforms.json",
      "1-knowledge-and-evidence-core/evidence-amplification/governance.json",
      "1-knowledge-and-evidence-core/people-and-crew/people.json",
    ],
    posting: "Drafts only. Nothing was posted. Posting follows the push-to-main approval gate.",
    channels,
  };
}

// ---------- drafts ----------
// Each paragraph follows: traveler concern -> JVTO action -> responsible person/system -> proof link -> benefit.

const LIMIT_NOTE = {
  documented: "platform-documented limit",
  target: "conservative target; the platform's own limit was not verified",
};

export function buildDrafts(s) {
  const who = `${s.brand} is operated by ${s.legalName} (NIB/TDUP ${s.nib}; Menkumham decree ${s.ahu}), office at ${s.address}.`;
  const crew = `Who will be with you? Every trip is private, and one JVTO team handles pickup, transport, guides, destination timing and the final drop-off. The guides and drivers are named with their roles at ${s.routes.team}, so you know who runs your route.`;
  const ijen = `Are you fit for the Ijen climb? Every guest on an Ijen route is health-screened before the ascent under JVTO's ${s.sopId} procedure, overseen by ${s.physician}. It is a screening step, not a diagnosis, and the method is public at ${s.routes.screening}.`;
  const term = `${POLICE_TERM}: founder ${s.leaderName} is assigned to Tourist Police (${s.policeUnit}) under order ${s.sprin}`;
  const police = `Who is accountable? ${term}; the order is published at ${s.routes.police}.`;
  const change = `What if a crater closes? When weather or volcanic activity closes a site, JVTO's operations team adjusts the itinerary and tells you what changes; how those calls are made is at ${s.routes.closures}, so a closure does not leave your day unplanned.`;
  const money = `Booking happens only on ${s.site.replace(/^https:\/\//, "")} with a 20% deposit. Cancel the whole booking 48 hours or more before Day 1 and 100% of your payment becomes Lifetime Package Credit (${s.routes.policy}).`;
  const proof = `Licences, police orders and policies are public at ${s.proof}, so you can check who you book with before you pay.`;

  const gbpDescription = [
    `${s.brand} is operated by ${s.legalName}, NIB/TDUP ${s.nib}, from ${s.street}, ${s.addressLocality}.`,
    `We run private East Java trips to Ijen, Bromo, Tumpak Sewu and Madakaripura from Surabaya or Bali, with one team responsible from pickup to drop-off.`,
    `Every Ijen guest is health-screened before the ascent under ${s.sopId}, overseen by ${s.physician}.`,
    `${term}.`,
    `Check our licences and police order at ${s.proof}`,
  ].join(" ");

  const gbpPost = [
    `Who is responsible for your East Java trip?`,
    who,
    police,
    ijen,
    proof,
  ].join("\n\n");

  const longForm = (intro) => [intro, crew, ijen, police, change, money, proof].join("\n\n");

  return {
    "google-business-profile": {
      channel: "Google Business Profile",
      url: s.sameAs.find((u) => u.includes("google.com/maps")),
      blocks: [
        { field: "Business description", limit: 750, limitKind: "documented", text: gbpDescription },
        { field: "Update post (replaces the 2026-10-19 founder post)", limit: 1500, limitKind: "documented", text: gbpPost },
      ],
    },
    trustpilot: {
      channel: "Trustpilot",
      url: s.sameAs.find((u) => u.includes("trustpilot.com")),
      blocks: [
        { field: "Company description (Written by the company)", limit: 2000, limitKind: "target",
          text: longForm(`${who} We plan private journeys across ${s.serviceArea}: Ijen, Bromo, Tumpak Sewu and Madakaripura, departing from Surabaya or Bali.`) },
      ],
    },
    tripadvisor: {
      channel: "TripAdvisor",
      url: s.sameAs.find((u) => u.includes("tripadvisor.com")),
      blocks: [
        { field: "About (owner description)", limit: 2000, limitKind: "target",
          text: longForm(`${who} Trips depart from Surabaya or Bali and cover Ijen, Bromo, Tumpak Sewu and Madakaripura in ${s.serviceArea}.`) },
        { field: "Location (listing address; request the move to this city)", limit: 160, limitKind: "target", text: s.address },
      ],
    },
    getyourguide: {
      channel: "GetYourGuide",
      url: s.sameAs.find((u) => u.includes("getyourguide.com")),
      blocks: [
        { field: "Supplier About", limit: 2000, limitKind: "target",
          text: longForm(`${who} Active as a brand since ${s.foundingYear}, we plan private journeys across ${s.serviceArea} from Surabaya or Bali.`) },
      ],
    },
    isic: {
      channel: "ISIC",
      url: s.sameAs.find((u) => u.includes("isic.org")),
      blocks: [
        { field: "Provider description", limit: 600, limitKind: "target",
          text: [
            `${s.brand} (${s.legalName}, NIB ${s.nib}) runs private Ijen and Bromo trips in ${s.serviceArea}.`,
            `${term}.`,
            `ISIC cardholders: the student package and how to use your card are at ${s.routes.isic}.`,
            `Every Ijen guest is health-screened before the ascent under ${s.sopId}. Proof: ${s.proof}`,
          ].join(" ") },
      ],
    },
  };
}

const count = (t) => [...t].length;

export function renderDraft(key, d) {
  const lines = [
    `# ${d.channel}: draft copy`,
    "",
    `- Profile: ${d.url}`,
    `- Generated by \`scripts/external-parity.mjs\` from the SSOT. Edit the SSOT or the script, then re-run; do not edit this file.`,
    `- Status: draft only, not posted. Posting rides the push-to-main approval gate.`,
    "",
  ];
  for (const b of d.blocks) {
    const n = count(b.text);
    if (n > b.limit) throw new Error(`${key} / ${b.field}: ${n} characters, limit ${b.limit}`);
    lines.push(`## ${b.field}`, "", `${n} / ${b.limit} characters (${LIMIT_NOTE[b.limitKind]})`, "", "```text", b.text, "```", "");
  }
  return lines.join("\n");
}

async function newestSnapshot() {
  const files = (await readdir(STATE_DIR)).filter((f) => /^snapshot-.*\.json$/.test(f)).sort();
  if (!files.length) throw new Error("no state/external-parity/snapshot-*.json");
  return JSON.parse(await readFile(path.join(STATE_DIR, files.at(-1)), "utf8"));
}

async function probe(snapshot) {
  for (const ch of Object.values(snapshot.channels)) {
    try {
      const res = await fetch(ch.url, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (JVTO external-parity, read-only)" } });
      ch.httpProbe = { status: res.status, at: new Date().toISOString() };
    } catch (err) {
      ch.httpProbe = { status: null, error: String(err.message ?? err), at: new Date().toISOString() };
    }
  }
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const s = await loadSsot();
  const drafts = buildDrafts(s);
  const rendered = Object.fromEntries(Object.entries(drafts).map(([k, d]) => [k, renderDraft(k, d)]));

  if (args.has("--check")) {
    let bad = 0;
    for (const [k, md] of Object.entries(rendered)) {
      const file = path.join(DRAFT_DIR, `${k}.md`);
      const onDisk = await readFile(file, "utf8").catch(() => null);
      if (onDisk?.replace(/\r\n/g, "\n") !== md) { console.error(`stale draft: ${path.relative(ROOT, file)}`); bad++; }
    }
    if (bad) process.exit(1);
    console.log("external drafts are current");
    return;
  }

  const snapshot = await newestSnapshot();
  if (args.has("--probe")) await probe(snapshot);
  const diff = buildDiff(snapshot, s);
  await mkdir(DRAFT_DIR, { recursive: true });
  await writeFile(path.join(STATE_DIR, `diff-${snapshot.capturedAt}.json`), `${JSON.stringify(diff, null, 2)}\n`);
  for (const [k, md] of Object.entries(rendered)) await writeFile(path.join(DRAFT_DIR, `${k}.md`), md);

  for (const [name, ch] of Object.entries(diff.channels)) {
    console.log(`${name}: ${JSON.stringify(ch.counts)}`);
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch((err) => { console.error(err); process.exit(2); });
}
