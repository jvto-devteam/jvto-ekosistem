import assert from "node:assert/strict";
import {
  checkContractIntegrity,
  checkGroupContract,
  countNodesByType,
  fragmentOf,
  matchingGroups,
  typesOf,
  validateArtifacts,
} from "../lib/validate-route-schema-contract.mjs";

const ORG = {
  "@id": "https://javavolcano-touroperator.com/#organization",
  "@type": ["Organization", "TravelAgency", "LocalBusiness"],
};
const PRODUCT = {
  "@id": "https://javavolcano-touroperator.com/why-jvto/reviews/100#product",
  "@type": "Product",
};

const reviewDetailSpec = {
  enforcement: "ekosistem-artifact",
  routeCount: 1,
  requiredTypes: ["Product", "Organization", "TravelAgency", "LocalBusiness"],
  optionalTypes: [],
  singletonTypes: ["Product", "Organization", "TravelAgency", "LocalBusiness"],
  forbiddenTypes: ["WebSite", "BreadcrumbList", "FAQPage"],
  requiredIdFragments: ["#product", "#organization"],
};

// typesOf tolerates the three shapes the generators actually emit and refuses
// to invent a type for a node that has none.
{
  assert.deepEqual(typesOf({ "@type": "Product" }), ["Product"]);
  assert.deepEqual(typesOf(ORG), ["Organization", "TravelAgency", "LocalBusiness"]);
  assert.deepEqual(typesOf({}), []);
  assert.deepEqual(typesOf(null), []);
  assert.deepEqual(typesOf({ "@type": ["Product", "", null, 7] }), ["Product"]);
}

// THE COUNTING RULE. One node carrying three type names is ONE node under each
// name — not three. Counting tokens instead would report this single
// #organization node as a triple and fail all 299 routes in the repo.
{
  const counts = countNodesByType([ORG]);
  assert.equal(counts.get("Organization"), 1);
  assert.equal(counts.get("TravelAgency"), 1);
  assert.equal(counts.get("LocalBusiness"), 1);
  assert.equal(counts.size, 3);
}

// A duplicated type name on ONE node still counts once for that node.
{
  const counts = countNodesByType([{ "@id": "x", "@type": ["Product", "Product"] }]);
  assert.equal(counts.get("Product"), 1);
}

// Two separate nodes of the same type do count twice — that is the singleton case.
{
  const counts = countNodesByType([
    { "@id": "a", "@type": "WebPage" },
    { "@id": "b", "@type": "WebPage" },
  ]);
  assert.equal(counts.get("WebPage"), 2);
}

{
  assert.equal(fragmentOf(ORG), "#organization");
  assert.equal(fragmentOf({ "@id": "https://example.com/no-fragment" }), null);
  assert.equal(fragmentOf({}), null);
  // A fragment containing a further '#' keeps everything after the first one.
  assert.equal(fragmentOf({ "@id": "https://x/y#a#b" }), "#a#b");
}

// PASSING CASE: the real shape of all 231 review-detail artifacts.
{
  const { violations, reviews } = checkGroupContract({
    route: "/why-jvto/reviews/100",
    group: "why-jvto/reviews-detail",
    spec: reviewDetailSpec,
    nodes: [ORG, PRODUCT],
  });
  assert.deepEqual(violations, []);
  assert.deepEqual(reviews, []);
}

// FAILING CASE: required type absent.
{
  const { violations } = checkGroupContract({
    route: "/why-jvto/reviews/100",
    group: "why-jvto/reviews-detail",
    spec: reviewDetailSpec,
    nodes: [ORG],
  });
  assert.equal(violations.length, 2, "missing Product trips both MISSING_REQUIRED_TYPE and MISSING_REQUIRED_ID");
  assert.ok(violations.some((v) => v.includes("MISSING_REQUIRED_TYPE")));
  assert.ok(violations.some((v) => v.includes("MISSING_REQUIRED_ID")));
  // The DoD demands route, group, rule, expected and actual in the message.
  const line = violations.find((v) => v.includes("MISSING_REQUIRED_TYPE"));
  assert.ok(line.includes("/why-jvto/reviews/100"), "message names the route");
  assert.ok(line.includes("why-jvto/reviews-detail"), "message names the group");
  assert.ok(line.includes("expected") && line.includes("actual"), "message names expected and actual");
}

// FAILING CASE: forbidden type present. FAQPage on a review permalink.
{
  const { violations } = checkGroupContract({
    route: "/why-jvto/reviews/100",
    group: "why-jvto/reviews-detail",
    spec: reviewDetailSpec,
    nodes: [ORG, PRODUCT, { "@id": "https://x/#faq", "@type": "FAQPage" }],
  });
  assert.equal(violations.length, 1);
  assert.ok(violations[0].includes("FORBIDDEN_TYPE_PRESENT"));
  assert.ok(violations[0].includes("FAQPage"));
}

// FAILING CASE: singleton violated by two distinct nodes.
{
  const { violations } = checkGroupContract({
    route: "/why-jvto/reviews/100",
    group: "why-jvto/reviews-detail",
    spec: reviewDetailSpec,
    nodes: [ORG, PRODUCT, { "@id": "https://x/#product-2", "@type": "Product" }],
  });
  assert.equal(violations.length, 1);
  assert.ok(violations[0].includes("SINGLETON_VIOLATION"));
  assert.ok(violations[0].includes("2 nodes"));
}

// An undeclared type is REVIEW, never a violation — the contract lagging behind
// the generator is not the same thing as the generator being wrong.
{
  const { violations, reviews } = checkGroupContract({
    route: "/why-jvto/reviews/100",
    group: "why-jvto/reviews-detail",
    spec: reviewDetailSpec,
    nodes: [ORG, PRODUCT, { "@id": "https://x/#thing", "@type": "SpecialAnnouncement" }],
  });
  assert.deepEqual(violations, []);
  assert.equal(reviews.length, 1);
  assert.ok(reviews[0].includes("UNKNOWN_TYPE"));
  assert.ok(reviews[0].includes("SpecialAnnouncement"));
}

// A web-owned group is skipped outright: there is no artifact to judge, and an
// empty node list must not read as "every required type is missing".
{
  const { violations, reviews } = checkGroupContract({
    route: "/entity",
    group: "entity",
    spec: { enforcement: "not-enforced-here", routeCount: 0, requiredTypes: ["CollectionPage"] },
    nodes: [],
  });
  assert.deepEqual(violations, []);
  assert.deepEqual(reviews, []);
}

// An unknown group is a violation, not a crash.
{
  const { violations } = checkGroupContract({ route: "/x", group: "nope", spec: undefined, nodes: [] });
  assert.equal(violations.length, 1);
  assert.ok(violations[0].includes("UNKNOWN_GROUP"));
}

// matchingGroups returns EVERY match, so an overlap is visible instead of being
// silently resolved by rule order.
{
  const rules = [
    { group: "a", pattern: "^/x$" },
    { group: "b", pattern: "^/x$" },
    { group: "c", pattern: "^/y$" },
  ];
  assert.deepEqual(matchingGroups("/x", rules), ["a", "b"]);
  assert.deepEqual(matchingGroups("/y", rules), ["c"]);
  assert.deepEqual(matchingGroups("/z", rules), []);
}

// An unusable pattern matches nothing instead of throwing, so the integrity
// check downstream can name it.
{
  assert.deepEqual(matchingGroups("/x", [{ group: "a", pattern: "^/x(" }]), []);
  assert.deepEqual(matchingGroups("/x", [{ group: "a", pattern: "^/x$" }, { group: "b", pattern: "*" }]), ["a"]);
}

// THE PROBE-J REGRESSION, on the real path rather than in isolation.
// checkContractIntegrity's invalid-pattern guard was already covered below and
// already passed — while probe J on 2026-09-08 still produced exit 1 with zero
// lines containing "invalid pattern". The guard was correct and unreachable:
// validateArtifacts calls matchingGroups first, which threw. A unit test of a
// guard proves nothing about whether anything can reach it.
{
  const contract = {
    classification: { rules: [{ group: "a", pattern: "^/why-jvto/reviews/(" }] },
    groups: { a: { routeCount: 1, requiredTypes: [], singletonTypes: [], forbiddenTypes: [] } },
  };
  const result = validateArtifacts({
    artifacts: [{ route: "/why-jvto/reviews/100", nodes: [] }],
    contract,
  });
  assert.ok(
    result.violations.some((v) => v.includes("invalid pattern")),
    "an unusable pattern must be named through validateArtifacts, not thrown",
  );
}

// Contract integrity: a group nobody can select is dead weight and must fail.
{
  const violations = checkContractIntegrity({
    classification: { rules: [{ group: "a", pattern: "^/a$" }] },
    groups: { a: { routeCount: 1 }, orphan: { routeCount: 0 } },
  });
  assert.equal(violations.length, 1);
  assert.ok(violations[0].includes("DEAD_GROUP"));
}

// Contract integrity: a rule pointing at a group that does not exist.
{
  const violations = checkContractIntegrity({
    classification: { rules: [{ group: "ghost", pattern: "^/a$" }] },
    groups: {},
  });
  assert.equal(violations.length, 1);
  assert.ok(violations[0].includes("groups{} does not define"));
}

// Contract integrity: a type both required and forbidden can never pass, so the
// contract itself is the defect.
{
  const violations = checkContractIntegrity({
    classification: { rules: [{ group: "a", pattern: "^/a$" }] },
    groups: { a: { routeCount: 1, requiredTypes: ["WebPage"], forbiddenTypes: ["WebPage"] } },
  });
  assert.equal(violations.length, 1);
  assert.ok(violations[0].includes("both required and forbidden"));
}

// Contract integrity: an unusable pattern must be named, not thrown.
{
  const violations = checkContractIntegrity({
    classification: { rules: [{ group: "a", pattern: "^/a(" }] },
    groups: { a: { routeCount: 1 } },
  });
  assert.ok(violations.some((v) => v.includes("invalid pattern")));
}

// Contract integrity: empty rules is a failure, not a vacuous pass. Without this,
// deleting the rules array would classify nothing and report nothing.
{
  const violations = checkContractIntegrity({ classification: { rules: [] }, groups: {} });
  assert.ok(violations.some((v) => v.includes("classification.rules is empty")));
}

const miniContract = {
  classification: {
    rules: [
      { group: "why-jvto/reviews-detail", pattern: "^/why-jvto/reviews/[^/]+$" },
      { group: "entity", pattern: "^/entity$" },
    ],
  },
  groups: {
    "why-jvto/reviews-detail": reviewDetailSpec,
    entity: { enforcement: "not-enforced-here", routeCount: 0 },
  },
};

// End to end: one conforming artifact, the declared count matching.
{
  const { violations, reviews, classified } = validateArtifacts({
    artifacts: [{ route: "/why-jvto/reviews/100", nodes: [ORG, PRODUCT] }],
    contract: miniContract,
  });
  assert.deepEqual(violations, []);
  assert.deepEqual(reviews, []);
  assert.deepEqual(
    classified.sort(([a], [b]) => a.localeCompare(b)),
    [["entity", 0], ["why-jvto/reviews-detail", 1]],
  );
}

// End to end: a route no rule matches must FAIL rather than be skipped. A skipped
// route is the silent-pass shape — it never enters the comparison at all.
{
  const { violations } = validateArtifacts({
    artifacts: [
      { route: "/why-jvto/reviews/100", nodes: [ORG, PRODUCT] },
      { route: "/surprise", nodes: [] },
    ],
    contract: miniContract,
  });
  assert.ok(violations.some((v) => v.includes("UNCLASSIFIED_ROUTE") && v.includes("/surprise")));
}

// End to end: ROUTE_COUNT_DRIFT. A generator that stops writing artifacts leaves
// every surviving route conforming, so only the count can catch it.
{
  const { violations } = validateArtifacts({ artifacts: [], contract: miniContract });
  const drift = violations.filter((v) => v.includes("ROUTE_COUNT_DRIFT"));
  assert.equal(drift.length, 1);
  assert.ok(drift[0].includes("expected 1 artifact routes, actual 0"));
}

// countRule "floor": growth passes. This is the case an exact count got wrong —
// sync-google-reviews.yml runs validate:schema and then commits new
// why-jvto__reviews__*.schema-output.json files in the same job, so equality
// would make every new Google review fail the workflow that produced it.
{
  const floorContract = {
    classification: { rules: [{ group: "why-jvto/reviews-detail", pattern: "^/why-jvto/reviews/[^/]+$" }] },
    groups: { "why-jvto/reviews-detail": { ...reviewDetailSpec, routeCount: 1, countRule: "floor" } },
  };
  const { violations } = validateArtifacts({
    artifacts: [
      { route: "/why-jvto/reviews/100", nodes: [ORG, PRODUCT] },
      { route: "/why-jvto/reviews/101", nodes: [ORG, { ...PRODUCT, "@id": "https://x/why-jvto/reviews/101#product" }] },
      { route: "/why-jvto/reviews/102", nodes: [ORG, { ...PRODUCT, "@id": "https://x/why-jvto/reviews/102#product" }] },
    ],
    contract: floorContract,
  });
  assert.deepEqual(violations, [], "3 routes against a floor of 1 must pass");
}

// countRule "floor": shrinkage still fails. A floor is not a disabled check —
// data disappearing is the failure it exists to catch.
{
  const floorContract = {
    classification: { rules: [{ group: "why-jvto/reviews-detail", pattern: "^/why-jvto/reviews/[^/]+$" }] },
    groups: { "why-jvto/reviews-detail": { ...reviewDetailSpec, routeCount: 5, countRule: "floor" } },
  };
  const { violations } = validateArtifacts({
    artifacts: [{ route: "/why-jvto/reviews/100", nodes: [ORG, PRODUCT] }],
    contract: floorContract,
  });
  const below = violations.filter((v) => v.includes("ROUTE_COUNT_BELOW_FLOOR"));
  assert.equal(below.length, 1);
  assert.ok(below[0].includes("expected at least 5 artifact routes, actual 1"));
  assert.equal(violations.filter((v) => v.includes("ROUTE_COUNT_DRIFT")).length, 0, "a floor group must not also report exact drift");
}

// countRule defaults to "exact" when the field is absent, so adding the feature
// changed nothing for the eighteen groups that did not opt in.
{
  const { violations } = validateArtifacts({
    artifacts: [
      { route: "/why-jvto/reviews/100", nodes: [ORG, PRODUCT] },
      { route: "/why-jvto/reviews/101", nodes: [ORG, { ...PRODUCT, "@id": "https://x/why-jvto/reviews/101#product" }] },
    ],
    contract: miniContract,
  });
  assert.ok(
    violations.some((v) => v.includes("ROUTE_COUNT_DRIFT") && v.includes("expected 1 artifact routes, actual 2")),
    "no countRule means exact, and 2 against 1 must still fail",
  );
}

// A misspelled countRule must fail loudly. Falling back to "exact" on a typo
// would silently restore the very outage this change removes.
{
  const violations = checkContractIntegrity({
    classification: { rules: [{ group: "a", pattern: "^/a$" }] },
    groups: { a: { routeCount: 1, countRule: "Floor" } },
  });
  assert.equal(violations.length, 1);
  assert.ok(violations[0].includes('countRule "Floor"'));
  assert.ok(violations[0].includes('expected "exact" or "floor"'));
}

// End to end: a group declaring no numeric routeCount is itself a violation, so
// the drift guard cannot be disabled by simply deleting the field.
{
  const { violations } = validateArtifacts({
    artifacts: [],
    contract: {
      classification: { rules: [{ group: "a", pattern: "^/a$" }] },
      groups: { a: { enforcement: "ekosistem-artifact" } },
    },
  });
  assert.ok(violations.some((v) => v.includes("declares no numeric routeCount")));
}

// End to end: two rules selecting one route is AMBIGUOUS, and the route is still
// checked against the first match rather than dropped.
{
  const { violations } = validateArtifacts({
    artifacts: [{ route: "/entity", nodes: [] }],
    contract: {
      classification: {
        rules: [
          { group: "entity", pattern: "^/entity$" },
          { group: "why-jvto/reviews-detail", pattern: "^/entity$" },
        ],
      },
      groups: miniContract.groups,
    },
  });
  assert.ok(violations.some((v) => v.includes("AMBIGUOUS_CLASSIFICATION")));
}

// requiredPageProperties: the #webpage node of a page must carry the listed properties. A page that drops one
// (measured 2026-10-22: dateModified/inLanguage/publisher on a handful of 325 pages) fails the artifact check.
{
  const spec = { ...reviewDetailSpec, requiredPageProperties: ["inLanguage", "lastReviewed"] };
  const page = (extra) => ({ "@id": "https://javavolcano-touroperator.com/x#webpage", "@type": "WebPage", ...extra });
  const missing = checkGroupContract({ route: "/x", group: "g", spec, nodes: [ORG, PRODUCT, page({ inLanguage: "en" })] });
  assert.ok(missing.violations.some((v) => v.includes("MISSING_REQUIRED_PROPERTY") && v.includes("lastReviewed")));
  const ok = checkGroupContract({ route: "/x", group: "g", spec, nodes: [ORG, PRODUCT, page({ inLanguage: "en", lastReviewed: "2026-08-21" })] });
  assert.ok(!ok.violations.some((v) => v.includes("MISSING_REQUIRED_PROPERTY")));
  const noPage = checkGroupContract({ route: "/x", group: "g", spec, nodes: [ORG, PRODUCT] });
  assert.ok(noPage.violations.some((v) => v.includes("MISSING_REQUIRED_PROPERTY")), "no #webpage node at all is also a miss");
}

console.log("route-schema-contract.test.mjs: all assertions passed");
