// scripts/generate-tour-spine-faq.mjs
//
// Compiles the hand-authored tour-detail FAQ spine into a resolved payload that
// jvto-web reads via /api/file. Producer half of backlog task T05A.
//
// Reads : 1-knowledge-and-evidence-core/tours/faq-spine/tour-spine-faq.source.json
//         plus the canonical fact files listed in CANONICAL_INPUTS
// Writes: 5-experience-engine/knowledge-feed/tour-spine-faq.feed-output.json
//
// This generator owns exactly one output file (OWNED_OUTPUT_RE) and never touches
// route-output-index.json, source-output-map.json, or schema-types-index.json.
// Writing a route row would push contentRoutes past the hard 51 assertion in
// deploy-vps.yml and fail every deploy.
//
// There is no placeholder mechanism anywhere else in this repo; the substituter
// below is deliberately small and fails loudly rather than emitting a partial
// sentence. T05A's definition of done requires an unresolved token to be a
// build failure, not a silently degraded answer.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { resolveGeneratedAt } from "./lib/generated-at.mjs";
import { fileURLToPath } from "node:url";

const SOURCE_PATH =
  "1-knowledge-and-evidence-core/tours/faq-spine/tour-spine-faq.source.json";
const OUTPUT_PATH =
  "5-experience-engine/knowledge-feed/tour-spine-faq.feed-output.json";

const SOURCE_SCHEMA_VERSION = "jvto/source/tour-spine-faq/v1";
const OUTPUT_SCHEMA_VERSION = "jvto/output/tour-spine-faq/v1";

// Every path this generator may write. knowledge-feed/ is shared with
// render-web-content-sources.mjs (public-web-content.feed-output.json) and with
// booking-sync (customer-portal-faq-packing-feed.json), so a future "prune stale
// outputs" addition must filter through this and never rm the directory.
const OWNED_OUTPUT_RE =
  /^5-experience-engine\/knowledge-feed\/tour-spine-faq\.feed-output\.json$/;

// Same predicate and constant name as scripts/lib/build-organization.mjs.
// The CONTRACT differs deliberately: build-organization degrades to emitting no
// rating node when this profile is missing, because a schema graph can omit one.
// Here it THROWS - T05A forbids a fabricated fallback, and half a sentence is
// not a publishable FAQ answer.
const AGGREGATE_PLATFORM = "Google Maps";

const CANONICAL_INPUTS = {
  organization:
    "1-knowledge-and-evidence-core/organization-identity/organization.json",
  credentials:
    "1-knowledge-and-evidence-core/credentials-and-public-evidence/credentials.json",
  partners:
    "1-knowledge-and-evidence-core/credentials-and-public-evidence/partners.json",
  reviewPlatforms:
    "1-knowledge-and-evidence-core/credentials-and-public-evidence/review-platforms.json",
  cancellationPolicy:
    "1-knowledge-and-evidence-core/policies/booking-payment-cancellation.source.json",
  depositRules:
    "2-product-and-commercial-core/deposit-rules/deposit-and-balance-rules.json",
};

const APPLIES_WHEN = new Set(["always", "ijen_only"]);
const ITEM_STATUSES = new Set(["published", "draft"]);
const PLACEHOLDER_RE = /\{\{\s*([A-Za-z0-9_.]+)\s*\}\}/g;

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function monthYear(iso) {
  if (typeof iso !== "string") return undefined;
  const m = /^(\d{4})-(\d{2})-\d{2}/.exec(iso);
  if (!m) return undefined;
  const monthIndex = Number(m[2]) - 1;
  if (monthIndex < 0 || monthIndex > 11) return undefined;
  return `${MONTHS[monthIndex]} ${m[1]}`;
}

function identifierValue(organization, type) {
  return organization?.identifiers?.find((i) => i.type === type)?.value;
}

function identifierDate(organization, type) {
  return organization?.identifiers?.find((i) => i.type === type)?.dateIssued;
}

function credentialValue(credentialsFile, key) {
  return credentialsFile?.credentials?.find((c) => c.key === key)?.value;
}

function googleProfile(canonical) {
  return canonical.reviewPlatforms?.profiles?.find(
    (p) => p.platform === AGGREGATE_PLATFORM,
  );
}

// The single registry of every fact a public tour FAQ answer may contain.
//
// NOTE the absence of any reviews.trustpilot.*, reviews.tripadvisor.* or
// reviews.blended.* key. The owner decision of 2026-08-15 - public rating is
// Google Maps only, never a combined average - is enforced structurally here:
// a source author cannot write a blended rating because no token addresses one.
// Do not add such a token without reopening that decision.
const depositRule = (c, id) => c.depositRules?.rules?.find((r) => r.id === id);
const percentGuard = (v, key) => {
  if (typeof v !== "number" || !(v > 0) || v > 100) fail(`${key} must be a percentage in (0, 100], got ${JSON.stringify(v)}`);
};
const daysGuard = (v, key) => {
  if (!Number.isInteger(v) || v < 1 || v > 60) fail(`${key} must be a whole number of days in [1, 60], got ${JSON.stringify(v)}`);
};

const FACTS = {
  // Deposit and balance rules: one file (deposit-and-balance-rules.json) is the home of every number below.
  "booking.deposit_percent": {
    input: "depositRules",
    pointer: "deposit-and-balance-rules.json#rules[id=standard-deposit].value",
    resolve: (c) => depositRule(c, "standard-deposit")?.value,
    guard: percentGuard,
  },
  "booking.close_departure_days": {
    input: "depositRules",
    pointer: "deposit-and-balance-rules.json#rules[id=close-departure-full-payment].condition",
    resolve: (c) => {
      const m = /within ([0-9]+) days/.exec(depositRule(c, "close-departure-full-payment")?.condition ?? "");
      return m ? Number(m[1]) : undefined;
    },
    guard: daysGuard,
  },
  "booking.close_departure_max_percent": {
    input: "depositRules",
    pointer: "deposit-and-balance-rules.json#rules[id=close-departure-full-payment].maximumRequiredPayment",
    resolve: (c) => depositRule(c, "close-departure-full-payment")?.maximumRequiredPayment,
    guard: percentGuard,
  },
  "booking.card_balance_days": {
    input: "depositRules",
    pointer: "deposit-and-balance-rules.json#rules[id=card-qris-balance-deadline].deadlineDaysBeforeDay1",
    resolve: (c) => depositRule(c, "card-qris-balance-deadline")?.deadlineDaysBeforeDay1,
    guard: daysGuard,
  },
  "booking.bank_balance_days": {
    input: "depositRules",
    pointer: "deposit-and-balance-rules.json#rules[id=bank-wise-balance-deadline].deadlineDaysBeforeDay1",
    resolve: (c) => depositRule(c, "bank-wise-balance-deadline")?.deadlineDaysBeforeDay1,
    guard: daysGuard,
  },
  "organization.legal_name": {
    input: "organization",
    pointer: "organization.json#legalName",
    resolve: (c) => c.organization?.legalName,
  },
  "organization.nib": {
    input: "organization",
    pointer: "organization.json#identifiers[type=NIB].value",
    resolve: (c) => identifierValue(c.organization, "NIB"),
  },
  "organization.ahu_month_year": {
    input: "organization",
    pointer: "organization.json#identifiers[type=AHU].dateIssued",
    resolve: (c) => monthYear(identifierDate(c.organization, "AHU")),
  },
  "isic.provider_id": {
    input: "partners",
    pointer: "partners.json#partners[key=isic].providerId",
    resolve: (c) => c.partners?.partners?.find((p) => p.key === "isic")?.providerId,
  },
  "credential.bbksda_se_35": {
    input: "credentials",
    pointer: "credentials.json#credentials[key=bbksda-se-35].value",
    resolve: (c) => credentialValue(c.credentials, "bbksda-se-35"),
  },
  // SE.1658 is legitimate for the EQUIPMENT claim - its access conditions name
  // the mask - and illegitimate for the HEALTH-CERTIFICATE claim, which it only
  // defers to (trust-claims.json:190). FORBIDDEN_PHRASES enforces that split per
  // item id. A global ban would delete a correct, sha256-anchored citation.
  "credential.bbksda_se_1658": {
    input: "credentials",
    pointer: "credentials.json#credentials[key=bbksda-se-1658].value",
    resolve: (c) => credentialValue(c.credentials, "bbksda-se-1658"),
  },
  // Bound to canon rather than hardcoded here. A constant in this file would be
  // the same drift T05A exists to remove - the terminology would then live in
  // two places and could diverge silently. Canon names the policy "Lifetime
  // Package Credit Policy"; the product is that minus the trailing " Policy".
  "policy.credit_product": {
    input: "cancellationPolicy",
    pointer:
      "booking-payment-cancellation.source.json#content.payload.schemaFacts.travelCreditAnnouncement.name",
    resolve: (c) => {
      const name =
        c.cancellationPolicy?.content?.payload?.schemaFacts?.travelCreditAnnouncement?.name;
      if (typeof name !== "string") return undefined;
      const product = name.replace(/\s+Policy$/, "").trim();
      return product === "" ? undefined : product;
    },
    guard: (v, key) => {
      if (typeof v === "string" && /\bTravel Credit\b/.test(v)) {
        fail(`${key} resolved to a retired term (${v}) - canon should say "Lifetime Package Credit"`);
      }
    },
  },
  "reviews.google.rating": {
    input: "reviewPlatforms",
    pointer: `review-platforms.json#profiles[platform=${AGGREGATE_PLATFORM}].rating`,
    resolve: (c) => googleProfile(c)?.rating,
    // Upper bound matters as much as the lower one: a decimal-point slip in a
    // review sync (4.9 -> 49) would otherwise publish "49 stars" to a public FAQ.
    guard: (v, key) => {
      if (typeof v !== "number" || !(v > 0) || v > 5) {
        fail(`${key} must be a number in (0, 5], got ${JSON.stringify(v)}`);
      }
    },
  },
  "reviews.google.review_count": {
    input: "reviewPlatforms",
    pointer: `review-platforms.json#profiles[platform=${AGGREGATE_PLATFORM}].reviewCount`,
    resolve: (c) => googleProfile(c)?.reviewCount,
    guard: (v, key) => {
      if (typeof v !== "number" || !(v >= 1)) {
        fail(`${key} must be a number of at least 1, got ${JSON.stringify(v)}`);
      }
    },
  },
  "reviews.google.verified_at": {
    input: "reviewPlatforms",
    pointer: `review-platforms.json#profiles[platform=${AGGREGATE_PLATFORM}].verifiedAt`,
    resolve: (c) => googleProfile(c)?.verifiedAt,
    // review-platforms.json's own rule: a rating is never presented without its
    // verifiedAt. An unparseable date published next to a rating is the same
    // failure as no date at all, so shape-check it rather than pass it through.
    guard: (v, key) => {
      if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) {
        fail(`${key} must be an ISO yyyy-mm-dd date, got ${JSON.stringify(v)}`);
      }
    },
  },
};

export const FACT_RESOLVER_KEYS = Object.freeze(Object.keys(FACTS));

// Pins the two locked decisions in code so removing a token from the source file
// fails the build instead of quietly publishing a weaker claim.
const REQUIRED_FACT_KEYS = {
  "tour-ijen-health-screening": ["credential.bbksda_se_35"],
  "tour-review-summary": [
    "reviews.google.rating",
    "reviews.google.review_count",
    "reviews.google.verified_at",
  ],
};

// `where` is an item id, or "*" for every item.
const FORBIDDEN_PHRASES = [
  {
    re: /SE\.1658/,
    where: "tour-ijen-health-screening",
    why: "SE.1658 reopened the crater and sets access conditions; SE.35 is the health-certificate basis (trust-claims.json:190)",
  },
  {
    re: /\bLifetime Travel Credit\b|\bTravel Credit\b/,
    where: "*",
    why: "retired term - the product is 'Lifetime Package Credit' (ekosistem CLAUDE.md)",
  },
  {
    re: /verified ISIC partner/i,
    where: "*",
    why: "partners.json isic.claimBoundary forbids this phrase verbatim",
  },
  {
    re: /when required|where applicable|if thresholds apply/i,
    where: "tour-ijen-health-screening",
    why: "the Ijen health screening is mandatory for every guest - no conditional framing",
  },
];

function fail(message) {
  throw new Error(`[tour-spine-faq] ${message}`);
}

function declaredTokens(template) {
  const found = [];
  for (const match of template.matchAll(PLACEHOLDER_RE)) found.push(match[1]);
  return found;
}

/**
 * Pure compile. No fs, so the test can drive it with fixtures.
 * Throws on any violation; never returns a partially resolved answer.
 */
export function compileTourSpineFaq({ source, canonical, generatedAt }) {
  if (!source || typeof source !== "object") fail("source is not an object");
  if (source.schema_version !== SOURCE_SCHEMA_VERSION) {
    fail(
      `source schema_version must be "${SOURCE_SCHEMA_VERSION}", got ${JSON.stringify(source.schema_version)}`,
    );
  }
  if (!Array.isArray(source.items) || source.items.length === 0) {
    fail("source.items must be a non-empty array");
  }

  const seenIds = new Set();
  const items = source.items.map((item) => {
    const id = item?.id;
    if (typeof id !== "string" || id.length === 0) fail("an item has no id");
    if (seenIds.has(id)) fail(`duplicate item id "${id}"`);
    seenIds.add(id);

    if (typeof item.question !== "string" || item.question.trim() === "") {
      fail(`item "${id}" has an empty question`);
    }
    if (typeof item.answer_template !== "string" || item.answer_template.trim() === "") {
      fail(`item "${id}" has an empty answer_template`);
    }
    if (!APPLIES_WHEN.has(item.applies_when)) {
      fail(
        `item "${id}" has applies_when ${JSON.stringify(item.applies_when)}; expected one of ${[...APPLIES_WHEN].join(", ")}`,
      );
    }
    if (!ITEM_STATUSES.has(item.status)) {
      fail(
        `item "${id}" has status ${JSON.stringify(item.status)}; expected one of ${[...ITEM_STATUSES].join(", ")}`,
      );
    }
    // Mirrors G2 and the crew convention: an unpublished record is excluded from
    // render, feed and JSON-LD rather than emitted with a flag. Until this check
    // existed the field was decorative - a draft item compiled and shipped, which
    // is worse than having no field at all, because it reads as a control.
    if (item.status !== "published") return null;

    const declared = Array.isArray(item.facts) ? item.facts : [];
    for (const key of declared) {
      if (!Object.hasOwn(FACTS, key)) {
        fail(`unknown fact key "${key}" in item "${id}"`);
      }
    }

    const used = new Set(declaredTokens(item.answer_template));
    for (const token of used) {
      if (!declared.includes(token)) {
        fail(
          `item "${id}" uses undeclared token {{${token}}} - add it to that item's "facts" so the source trace stays complete`,
        );
      }
    }
    for (const key of declared) {
      if (!used.has(key)) {
        fail(
          `item "${id}" declares fact "${key}" but never uses it - an unused declaration would claim provenance the answer does not rely on`,
        );
      }
    }

    for (const key of REQUIRED_FACT_KEYS[id] ?? []) {
      if (!declared.includes(key)) {
        fail(`item "${id}" must declare and use fact "${key}"`);
      }
    }

    const facts = declared.map((key) => {
      const spec = FACTS[key];
      const value = spec.resolve(canonical);
      if (spec.guard) spec.guard(value, key);
      if (value === undefined || value === null || value === "") {
        fail(
          `fact "${key}" for item "${id}" did not resolve (looked at ${spec.pointer}) - refusing to emit a fabricated value`,
        );
      }
      return { key, value, source_pointer: spec.pointer };
    });

    let answer = item.answer_template;
    for (const { key, value } of facts) {
      answer = answer.replaceAll(`{{${key}}}`, String(value));
    }

    // Post-condition, so the guarantee survives a future rewrite of the substituter.
    const leftover = /\{\{[^}]*\}\}/.exec(answer);
    if (leftover) {
      fail(`item "${id}" still contains an unresolved placeholder ${leftover[0]}`);
    }

    for (const rule of FORBIDDEN_PHRASES) {
      if (rule.where !== "*" && rule.where !== id) continue;
      if (rule.re.test(answer)) {
        fail(`item "${id}" contains a forbidden phrase (${rule.re}) - ${rule.why}`);
      }
    }

    const sourceFiles = [SOURCE_PATH];
    for (const { key } of facts) {
      const input = FACTS[key].input;
      if (input && !sourceFiles.includes(CANONICAL_INPUTS[input])) {
        sourceFiles.push(CANONICAL_INPUTS[input]);
      }
    }

    const compiled = {
      id,
      question: item.question,
      answer,
      applies_when: item.applies_when,
      facts,
      source_trace: {
        generated_at: generatedAt,
        source_files: sourceFiles,
        fact_keys: declared,
      },
    };
    if (item.ui_meta) compiled.ui_meta = item.ui_meta;
    if (item.ui_link) compiled.ui_link = item.ui_link;
    return compiled;
  }).filter((compiled) => compiled !== null);

  if (items.length === 0) fail("no published items - refusing to emit an empty payload");

  const allSourceFiles = [SOURCE_PATH];
  for (const item of items) {
    for (const file of item.source_trace.source_files) {
      if (!allSourceFiles.includes(file)) allSourceFiles.push(file);
    }
  }

  return {
    schema_version: OUTPUT_SCHEMA_VERSION,
    output_type: "tour_spine_faq_feed",
    generated_at: generatedAt,
    route_family: source.route_family ?? "tour-detail",
    item_count: items.length,
    items,
    source_trace: {
      generated_at: generatedAt,
      generator: "scripts/generate-tour-spine-faq.mjs",
      source_files: allSourceFiles,
    },
  };
}

async function defaultReadJson(archiveRoot, relativePath) {
  return JSON.parse(await readFile(path.join(archiveRoot, relativePath), "utf8"));
}

async function defaultWriteJson(archiveRoot, relativePath, value) {
  const full = path.join(archiveRoot, relativePath);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, `${JSON.stringify(value, null, 2)}\n`);
}

export async function generateTourSpineFaq({
  archiveRoot = process.cwd(),
  // Deterministic by default; tests still inject their own `now`.
  now = () => new Date(resolveGeneratedAt(archiveRoot)),
  readJson = defaultReadJson,
  writeJson = defaultWriteJson,
} = {}) {
  if (!OWNED_OUTPUT_RE.test(OUTPUT_PATH)) {
    fail(`refusing to write ${OUTPUT_PATH}: not an output this generator owns`);
  }

  // The source file IS the product - never swallow ENOENT the way
  // generate-review-schema.mjs's readJsonIfExists does for optional inputs.
  const source = await readJson(archiveRoot, SOURCE_PATH);

  const canonical = {};
  for (const [name, relativePath] of Object.entries(CANONICAL_INPUTS)) {
    canonical[name] = await readJson(archiveRoot, relativePath);
  }

  const payload = compileTourSpineFaq({
    source,
    canonical,
    generatedAt: now().toISOString(),
  });

  await writeJson(archiveRoot, OUTPUT_PATH, payload);
  return { written: [OUTPUT_PATH], itemCount: payload.item_count };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generateTourSpineFaq()
    .then(({ written, itemCount }) => {
      console.log(JSON.stringify({ written, itemCount }, null, 2));
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
