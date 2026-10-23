import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  compileTourSpineFaq,
  generateTourSpineFaq,
  FACT_RESOLVER_KEYS,
} from "../generate-tour-spine-faq.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const GENERATED_AT = "2026-01-01T00:00:00.000Z";

const SOURCE_PATH =
  "1-knowledge-and-evidence-core/tours/faq-spine/tour-spine-faq.source.json";
const OUTPUT_PATH =
  "5-experience-engine/knowledge-feed/tour-spine-faq.feed-output.json";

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

function canonicalFixture(overrides = {}) {
  return {
    organization: {
      legalName: "PT Java Volcano Rendezvous",
      identifiers: [
        { type: "NIB", value: "1102230032918" },
        { type: "AHU", value: "AHU-0010187.AH.01.01.TAHUN 2023", dateIssued: "2023-02-08" },
      ],
    },
    credentials: {
      credentials: [
        { key: "bbksda-se-35", value: "SE.35/K2/BIDTEK.1/KSA/1/2024" },
        { key: "bbksda-se-1658", value: "SE.1658/K2/BIDTEK.1/KSA/9/2024" },
      ],
    },
    partners: { partners: [{ key: "isic", providerId: "259268" }] },
    depositRules: {
      rules: [
        { id: "standard-deposit", value: 20 },
        { id: "close-departure-full-payment", condition: "Day 1 is within 14 days", maximumRequiredPayment: 100 },
        { id: "card-qris-balance-deadline", deadlineDaysBeforeDay1: 5 },
        { id: "bank-wise-balance-deadline", deadlineDaysBeforeDay1: 3 },
      ],
    },
    reviewPlatforms: {
      profiles: [
        { platform: "Trustpilot", rating: 4.8, reviewCount: 51, verifiedAt: "2026-05-09" },
        { platform: "Google Maps", rating: 4.9, reviewCount: 169, verifiedAt: "2026-09-09" },
        { platform: "TripAdvisor", rating: 4.95, reviewCount: 21, verifiedAt: "2026-04-22" },
        { platform: "GetYourGuide", rating: null, reviewCount: null, verifiedAt: null },
      ],
    },
    cancellationPolicy: {
      content: {
        payload: {
          schemaFacts: {
            travelCreditAnnouncement: { name: "Lifetime Package Credit Policy" },
          },
        },
      },
    },
    ...overrides,
  };
}

function sourceFixture(items) {
  return {
    schema_version: "jvto/source/tour-spine-faq/v1",
    route_family: "tour-detail",
    items,
  };
}

function item(overrides = {}) {
  return {
    id: "tour-licensed-operator",
    question: "Is JVTO a licensed Indonesian tour operator?",
    answer_template: "NIB {{organization.nib}}.",
    facts: ["organization.nib"],
    applies_when: "always",
    status: "published",
    ...overrides,
  };
}

const compile = (items, canonical = canonicalFixture()) =>
  compileTourSpineFaq({ source: sourceFixture(items), canonical, generatedAt: GENERATED_AT });

// --- Block 1: substitution resolves and leaves no placeholder ---------------
{
  const out = compile([item()]);
  assert.equal(out.items[0].answer, "NIB 1102230032918.");
  assert.doesNotMatch(out.items[0].answer, /\{\{/);
  assert.equal(out.item_count, 1);
  assert.equal(out.schema_version, "jvto/output/tour-spine-faq/v1");
  assert.deepEqual(out.items[0].source_trace.fact_keys, ["organization.nib"]);
  assert.ok(
    out.items[0].source_trace.source_files.includes(CANONICAL_INPUTS.organization),
    "source_trace must name the canonical file the fact came from",
  );
}

// --- Block 1b: the REAL source against the REAL canonical files -------------
// Structure only. Deliberately asserts no rating or count: those move on every
// Google sync, and pinning them here would turn a content sync into a deploy
// failure. Block 2 covers the rating rule using a fixture instead.
{
  const source = JSON.parse(await readFile(path.join(ROOT, SOURCE_PATH), "utf8"));
  const canonical = {};
  for (const [name, rel] of Object.entries(CANONICAL_INPUTS)) {
    canonical[name] = JSON.parse(await readFile(path.join(ROOT, rel), "utf8"));
  }
  const out = compileTourSpineFaq({ source, canonical, generatedAt: GENERATED_AT });

  assert.equal(out.item_count, 10);
  assert.deepEqual(
    out.items.map((i) => i.id),
    [
      "tour-all-inclusive-price",
      "tour-licensed-operator",
      "tour-isic-student-rate",
      "tour-who-runs-my-tour",
      "tour-eco-responsible",
      "tour-ijen-health-screening",
      "tour-booking-deposit",
      "tour-cancellation",
      "tour-volcano-closure",
      "tour-review-summary",
    ],
  );
  assert.deepEqual(
    out.items.filter((i) => i.applies_when === "ijen_only").map((i) => i.id),
    ["tour-ijen-health-screening"],
  );
  const canonicalPaths = Object.values(CANONICAL_INPUTS);
  for (const i of out.items) {
    assert.doesNotMatch(i.answer, /\{\{/, `${i.id} has an unresolved placeholder`);
    // NOT `source_files.length > 0`: that is seeded with the source path
    // unconditionally and can never fail, so it asserts nothing about
    // provenance. An item that declares facts must name the canonical file
    // each of those facts actually came from.
    if (i.facts.length > 0) {
      assert.ok(
        i.source_trace.source_files.some((f) => canonicalPaths.includes(f)),
        `${i.id} declares facts but its source_trace names no canonical file`,
      );
      for (const fact of i.facts) {
        assert.ok(fact.source_pointer, `${i.id} fact ${fact.key} has no source_pointer`);
        assert.notEqual(fact.value, undefined, `${i.id} fact ${fact.key} has no value`);
      }
    }
  }
}

// --- Block 2: the rating is Google Maps only, never a blend -----------------
{
  const out = compile([
    item({
      id: "tour-review-summary",
      question: "What do past guests say about JVTO?",
      answer_template:
        "{{reviews.google.rating}} stars across {{reviews.google.review_count}} reviews, verified {{reviews.google.verified_at}}.",
      facts: [
        "reviews.google.rating",
        "reviews.google.review_count",
        "reviews.google.verified_at",
      ],
    }),
  ]);
  const answer = out.items[0].answer;

  assert.match(answer, /4\.9/);
  assert.match(answer, /169/);
  assert.match(answer, /2026-09-09/);
  // 4.8 / 4.95 are the other platforms' ratings; 241 is the summed total the old
  // jvto-web buildReviewSummaryAnswer() produced; 4.88 is their unweighted mean.
  assert.doesNotMatch(answer, /4\.8|4\.95|4\.88|241/);

  // Structural guarantee: no token can address another platform or a blend.
  // Matches on the platform names and on blend vocabulary, not just the
  // "reviews." prefix - a token called aggregate.rating would slip a
  // prefix-only filter.
  assert.deepEqual(
    FACT_RESOLVER_KEYS.filter(
      (k) => k.startsWith("reviews.") && !k.startsWith("reviews.google."),
    ),
    [],
  );
  assert.deepEqual(
    FACT_RESOLVER_KEYS.filter((k) =>
      /trustpilot|tripadvisor|getyourguide|blend|aggregate|combined|average/i.test(k),
    ),
    [],
  );
}

// --- Block 2b: the rating guards are two-sided -------------------------------
{
  const reviewItem = item({
    id: "tour-review-summary",
    answer_template:
      "{{reviews.google.rating}} / {{reviews.google.review_count}} / {{reviews.google.verified_at}}",
    facts: [
      "reviews.google.rating",
      "reviews.google.review_count",
      "reviews.google.verified_at",
    ],
  });
  const withGoogle = (profile) =>
    canonicalFixture({ reviewPlatforms: { profiles: [{ platform: "Google Maps", ...profile }] } });

  // A decimal-point slip in a review sync must not publish "49 stars".
  assert.throws(
    () =>
      compile([reviewItem], withGoogle({ rating: 49, reviewCount: 169, verifiedAt: "2026-09-09" })),
    /reviews\.google\.rating must be a number in \(0, 5\]/,
  );

  // An unparseable date next to a rating is the same failure as no date.
  assert.throws(
    () =>
      compile([
        reviewItem,
      ], withGoogle({ rating: 4.9, reviewCount: 169, verifiedAt: "NOT-A-DATE" })),
    /reviews\.google\.verified_at must be an ISO/,
  );
  assert.throws(
    () => compile([reviewItem], withGoogle({ rating: 4.9, reviewCount: 169, verifiedAt: null })),
    /reviews\.google\.verified_at must be an ISO/,
  );

  // Exactly 5.0 is legitimate and must still compile.
  const perfect = compile(
    [reviewItem],
    withGoogle({ rating: 5, reviewCount: 12, verifiedAt: "2026-09-09" }),
  );
  assert.match(perfect.items[0].answer, /^5 \/ 12 \/ 2026-09-09$/);
}

// --- Block 2c: status is a real publication gate, not decoration -------------
{
  // Until this was enforced a draft item compiled and shipped - a control that
  // looks like it exists and does not.
  const out = compile([item(), item({ id: "tour-draft-thing", status: "draft" })]);
  assert.equal(out.item_count, 1);
  assert.deepEqual(out.items.map((i) => i.id), ["tour-licensed-operator"]);

  assert.throws(() => compile([item({ status: "live" })]), /has status "live"/);
  assert.throws(() => compile([item({ status: undefined })]), /has status undefined/);
  assert.throws(
    () => compile([item({ status: "draft" })]),
    /no published items - refusing to emit an empty payload/,
  );
}

// --- Block 3: an unresolved placeholder is a failure (T05A definition of done)
{
  // token used but not declared
  assert.throws(
    () => compile([item({ facts: [] })]),
    /undeclared token \{\{organization\.nib\}\}/,
  );

  // fact key not in the registry
  assert.throws(
    () =>
      compile([
        item({ answer_template: "{{organization.qr_code}}", facts: ["organization.qr_code"] }),
      ]),
    /unknown fact key "organization\.qr_code"/,
  );

  // declared but never used - would claim provenance the answer does not rely on
  assert.throws(
    () =>
      compile([
        item({ answer_template: "No tokens here.", facts: ["organization.nib"] }),
      ]),
    /declares fact "organization\.nib" but never uses it/,
  );

  // duplicate ids
  assert.throws(() => compile([item(), item()]), /duplicate item id/);

  // bad applies_when
  assert.throws(() => compile([item({ applies_when: "sometimes" })]), /applies_when/);

  // wrong source schema version
  assert.throws(
    () =>
      compileTourSpineFaq({
        source: { schema_version: "jvto/source/tour-spine-faq/v0", items: [item()] },
        canonical: canonicalFixture(),
        generatedAt: GENERATED_AT,
      }),
    /schema_version/,
  );
}

// --- Block 4: no fabricated rating or identity ------------------------------
{
  const reviewItem = item({
    id: "tour-review-summary",
    answer_template:
      "{{reviews.google.rating}} / {{reviews.google.review_count}} / {{reviews.google.verified_at}}",
    facts: [
      "reviews.google.rating",
      "reviews.google.review_count",
      "reviews.google.verified_at",
    ],
  });

  // Google Maps profile absent entirely -> throw, never fall back to Trustpilot
  const noGoogle = canonicalFixture({
    reviewPlatforms: {
      profiles: [{ platform: "Trustpilot", rating: 4.8, reviewCount: 51, verifiedAt: "2026-05-09" }],
    },
  });
  assert.throws(() => compile([reviewItem], noGoogle), /reviews\.google\.rating/);

  // rating 0 / count 0 -> throw (mirrors G4 and the no-zero-rating rule)
  const zeroed = canonicalFixture({
    reviewPlatforms: {
      profiles: [{ platform: "Google Maps", rating: 0, reviewCount: 0, verifiedAt: "2026-09-09" }],
    },
  });
  assert.throws(() => compile([reviewItem], zeroed), /reviews\.google\.rating/);

  const zeroCount = canonicalFixture({
    reviewPlatforms: {
      profiles: [{ platform: "Google Maps", rating: 4.9, reviewCount: 0, verifiedAt: "2026-09-09" }],
    },
  });
  assert.throws(() => compile([reviewItem], zeroCount), /reviews\.google\.review_count/);

  // identity missing -> throw
  const noNib = canonicalFixture({
    organization: { legalName: "PT Java Volcano Rendezvous", identifiers: [] },
  });
  assert.throws(() => compile([item()], noNib), /fact "organization\.nib".*did not resolve/s);
}

// --- Block 5: locked decisions -----------------------------------------------
{
  // The health-screening item cites SE.35, and SE.1658 is refused THERE.
  const ijen = item({
    id: "tour-ijen-health-screening",
    question: "What is the Ijen health screening you mention?",
    answer_template: "Certificate required under BBKSDA {{credential.bbksda_se_35}}.",
    facts: ["credential.bbksda_se_35"],
    applies_when: "ijen_only",
  });
  const out = compile([ijen]);
  assert.match(out.items[0].answer, /SE\.35\/K2\/BIDTEK\.1\/KSA\/1\/2024/);
  assert.doesNotMatch(out.items[0].answer, /SE\.1658/);

  // Declares se_35 too, so the required-fact check passes and the SE.1658 forbid
  // is what actually fires. Without that the item fails for the other reason and
  // this assertion would pass while testing nothing.
  assert.throws(
    () =>
      compile([
        item({
          id: "tour-ijen-health-screening",
          answer_template:
            "Certificate required under BBKSDA {{credential.bbksda_se_35}}, reaffirmed by {{credential.bbksda_se_1658}}.",
          facts: ["credential.bbksda_se_35", "credential.bbksda_se_1658"],
          applies_when: "ijen_only",
        }),
      ]),
    /forbidden phrase/,
  );

  // ...but SE.1658 is ALLOWED on the equipment claim: it is that circular's own
  // access condition. A global ban would delete a correct, sha256-anchored cite.
  const mask = compile([
    item({
      id: "tour-all-inclusive-price",
      answer_template: "Gas mask required under BBKSDA {{credential.bbksda_se_1658}}.",
      facts: ["credential.bbksda_se_1658"],
    }),
  ]);
  assert.match(mask.items[0].answer, /SE\.1658\/K2\/BIDTEK\.1\/KSA\/9\/2024/);

  // required facts cannot be dropped from the two pinned items
  assert.throws(
    () =>
      compile([
        item({
          id: "tour-ijen-health-screening",
          answer_template: "Screening happens.",
          facts: [],
          applies_when: "ijen_only",
        }),
      ]),
    /must declare and use fact "credential\.bbksda_se_35"/,
  );

  // retired credit terminology
  assert.throws(
    () => compile([item({ answer_template: "You get Travel Credit. {{organization.nib}}" })]),
    /forbidden phrase/,
  );
  assert.throws(
    () =>
      compile([item({ answer_template: "You get Lifetime Travel Credit. {{organization.nib}}" })]),
    /forbidden phrase/,
  );
  const credit = compile([
    item({
      answer_template: "You get {{policy.credit_product}}.",
      facts: ["policy.credit_product"],
    }),
  ]);
  assert.equal(credit.items[0].answer, "You get Lifetime Package Credit.");

  // forbidden ISIC claim
  assert.throws(
    () =>
      compile([item({ answer_template: "JVTO is a verified ISIC partner. {{organization.nib}}" })]),
    /forbidden phrase/,
  );

  // conditional framing on a mandatory requirement
  assert.throws(
    () =>
      compile([
        item({
          id: "tour-ijen-health-screening",
          answer_template:
            "A certificate under BBKSDA {{credential.bbksda_se_35}} is needed where applicable.",
          facts: ["credential.bbksda_se_35"],
          applies_when: "ijen_only",
        }),
      ]),
    /forbidden phrase/,
  );
}

// --- Block 6: output ownership and source placement --------------------------
{
  const source = JSON.parse(await readFile(path.join(ROOT, SOURCE_PATH), "utf8"));
  const canonical = {};
  for (const [name, rel] of Object.entries(CANONICAL_INPUTS)) {
    canonical[name] = JSON.parse(await readFile(path.join(ROOT, rel), "utf8"));
  }

  const written = new Map();
  const result = await generateTourSpineFaq({
    archiveRoot: "/nonexistent-fake-root",
    now: () => new Date(GENERATED_AT),
    readJson: async (_root, rel) => {
      if (rel === SOURCE_PATH) return source;
      const name = Object.keys(CANONICAL_INPUTS).find((k) => CANONICAL_INPUTS[k] === rel);
      if (name) return canonical[name];
      throw new Error(`unexpected read: ${rel}`);
    },
    writeJson: async (_root, rel, value) => {
      written.set(rel, value);
    },
  });

  // Proves it cannot clobber public-web-content.feed-output.json,
  // customer-portal-faq-packing-feed.json, route-output-index.json, or
  // source-output-map.json - a route row would break the 51-route assertion.
  assert.deepEqual([...written.keys()], [OUTPUT_PATH]);
  assert.deepEqual(result.written, [OUTPUT_PATH]);
  assert.equal(result.itemCount, 10);

  // Fails loudly the day someone flattens the source into the routed directory,
  // where render-web-content-sources.mjs would pick it up as a page.
  const routed = (await readdir(path.join(ROOT, "1-knowledge-and-evidence-core/tours")))
    .filter((f) => f.endsWith(".source.json"))
    .sort();
  assert.ok(
    !routed.includes("tour-spine-faq.source.json"),
    "tour-spine-faq.source.json must stay in tours/faq-spine/, not tours/ - see the file's _comment",
  );
}

console.log("tour-spine-faq.test.mjs: all assertions passed");

// The booking answer states the deposit and balance deadlines from deposit-and-balance-rules.json and from nowhere else.
{
  const rules = JSON.parse(await readFile(path.join(ROOT, "2-product-and-commercial-core/deposit-rules/deposit-and-balance-rules.json"), "utf8")).rules;
  const out = JSON.parse(await readFile(path.join(ROOT, "5-experience-engine/knowledge-feed/tour-spine-faq.feed-output.json"), "utf8"));
  const answer = out.items.find((i) => i.id === "tour-booking-deposit").answer;
  const deposit = rules.find((r) => r.id === "standard-deposit").value;
  const card = rules.find((r) => r.id === "card-qris-balance-deadline").deadlineDaysBeforeDay1;
  const bank = rules.find((r) => r.id === "bank-wise-balance-deadline").deadlineDaysBeforeDay1;
  assert.ok(answer.includes(`A ${deposit}% deposit`) && answer.includes(`${card} days before Day 1 when paying by card`) && answer.includes(`${bank} days before Day 1 by bank wire`), answer);
  assert.ok(!/[{][{]/.test(answer), "no unresolved token");
}
