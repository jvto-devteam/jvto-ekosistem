// Per-group schema contract checks (T03, 2026-09-08).
//
// SCOPE: these functions judge an ekosistem ARTIFACT graph
// (5-experience-engine/json-ld/pages/*.schema-output.json), never rendered HTML.
// The rendered page carries additional nodes injected by jvto-web; the contract
// records those per group as `webAssembledTypes` and this module never reads
// that field. Enforcing the rendered page is T04's job.
//
// PURE: no fs, no network, no process. Every function takes data and returns
// violation strings. The caller does the I/O — same split the rest of scripts/
// already uses.
//
// COUNTING IS PER NODE, NOT PER TYPE TOKEN. One node typed
// ["Organization","TravelAgency","LocalBusiness"] is one node under each of the
// three names, so all three can be singletons simultaneously. Counting tokens
// would report that single node as three and fail every route in the repo.

/** A violation carries route, group, rule, expected and actual — the DoD's four. */
const violation = ({ route, group, rule, expected, actual }) =>
  `${route} [${group}] ${rule}: expected ${expected}, actual ${actual}`;

/** Node types as an array, tolerating a bare string, an array, or a missing @type. */
export function typesOf(node) {
  const type = node?.["@type"];
  if (Array.isArray(type)) return type.filter((t) => typeof t === "string" && t);
  return typeof type === "string" && type ? [type] : [];
}

/**
 * Nodes per type name. A node contributes 1 to each of its own type names and
 * is never counted twice under the same name.
 */
export function countNodesByType(nodes) {
  const counts = new Map();
  for (const node of nodes) {
    for (const type of new Set(typesOf(node))) {
      counts.set(type, (counts.get(type) ?? 0) + 1);
    }
  }
  return counts;
}

/** The `#fragment` of an @id, or null when the id carries none. */
export function fragmentOf(node) {
  const id = node?.["@id"];
  if (typeof id !== "string" || !id.includes("#")) return null;
  return `#${id.slice(id.indexOf("#") + 1)}`;
}

/**
 * All groups whose pattern matches. Returns every match, not the first: one
 * match is the contract working, two is a contract defect that must be named
 * rather than silently resolved by ordering.
 */
export function matchingGroups(route, rules) {
  return rules
    .filter((rule) => {
      // An unparseable pattern matches nothing here so that
      // checkContractIntegrity can NAME it. Without the catch, new RegExp threw
      // from inside this filter before the integrity check ran, and the guard at
      // line 77 could never fire: probe J on 2026-09-08 set a pattern to
      // '^/why-jvto/reviews/(' and got exit 1 with zero lines containing
      // "invalid pattern" — a stack trace wearing the exit code that means the
      // contract was violated. Same defect class the T02 review named: a
      // measurement that did not happen, disguised as a measurement that failed.
      try {
        return new RegExp(rule.pattern).test(route);
      } catch {
        return false;
      }
    })
    .map((rule) => rule.group);
}

/**
 * Structural checks on the contract itself, independent of any artifact.
 * Catches the failure modes that would otherwise make a run pass for the wrong
 * reason: an unusable regex, a group nobody references, a type that is required
 * and forbidden at once.
 */
export function checkContractIntegrity(contract) {
  const violations = [];
  const groups = contract?.groups ?? {};
  const rules = contract?.classification?.rules ?? [];

  if (rules.length === 0) violations.push("contract: classification.rules is empty");

  for (const [index, rule] of rules.entries()) {
    if (!rule?.group || !rule?.pattern) {
      violations.push(`contract: classification.rules[${index}] needs both group and pattern`);
      continue;
    }
    try {
      new RegExp(rule.pattern);
    } catch (error) {
      violations.push(`contract: classification.rules[${index}] (${rule.group}) has an invalid pattern - ${error.message}`);
    }
    if (!Object.hasOwn(groups, rule.group)) {
      violations.push(`contract: classification rule ${index} names group "${rule.group}", which groups{} does not define`);
    }
  }

  const ruleGroups = new Set(rules.map((rule) => rule.group));
  for (const name of Object.keys(groups)) {
    if (!ruleGroups.has(name)) {
      violations.push(`contract: group "${name}" is defined but no classification rule can ever select it (DEAD_GROUP)`);
    }
    const spec = groups[name];
    const countRule = spec?.countRule ?? "exact";
    if (countRule !== "exact" && countRule !== "floor") {
      violations.push(
        `contract: group "${name}" has countRule "${countRule}"; expected "exact" or "floor". A typo must fail here rather than fall back to a stricter rule and go red on the next sync.`,
      );
    }
    const required = new Set(spec?.requiredTypes ?? []);
    for (const type of spec?.forbiddenTypes ?? []) {
      if (required.has(type)) {
        violations.push(`contract: group "${name}" lists ${type} as both required and forbidden`);
      }
    }
    for (const type of spec?.optionalTypes ?? []) {
      if (required.has(type)) {
        violations.push(`contract: group "${name}" lists ${type} as both required and optional`);
      }
    }
  }

  return violations;
}

/**
 * One artifact against its group's spec.
 *
 * An unknown type — one the spec neither requires, allows, nor forbids — is
 * reported as REVIEW rather than a violation, per the T03 rules: a new node
 * type is a contract that has not caught up, not proof of a defect.
 */
export function checkGroupContract({ route, group, spec, nodes }) {
  const violations = [];
  const reviews = [];

  if (!spec) {
    violations.push(`${route} [${group}] UNKNOWN_GROUP: expected a group defined in the contract, actual none`);
    return { violations, reviews };
  }
  if (spec.enforcement === "not-enforced-here") return { violations, reviews };

  const counts = countNodesByType(nodes);
  const required = spec.requiredTypes ?? [];
  const optional = spec.optionalTypes ?? [];
  const forbidden = spec.forbiddenTypes ?? [];
  const singleton = spec.singletonTypes ?? [];

  for (const type of required) {
    const actual = counts.get(type) ?? 0;
    if (actual === 0) {
      violations.push(violation({ route, group, rule: "MISSING_REQUIRED_TYPE", expected: `>=1 ${type} node`, actual: "0" }));
    }
  }

  for (const type of forbidden) {
    const actual = counts.get(type) ?? 0;
    if (actual > 0) {
      violations.push(violation({ route, group, rule: "FORBIDDEN_TYPE_PRESENT", expected: `0 ${type} nodes`, actual: String(actual) }));
    }
  }

  for (const type of singleton) {
    const actual = counts.get(type) ?? 0;
    if (actual > 1) {
      violations.push(violation({ route, group, rule: "SINGLETON_VIOLATION", expected: `at most 1 ${type} node`, actual: `${actual} nodes` }));
    }
  }

  const fragments = new Set(nodes.map(fragmentOf).filter(Boolean));
  for (const fragment of spec.requiredIdFragments ?? []) {
    if (!fragments.has(fragment)) {
      violations.push(
        violation({
          route,
          group,
          rule: "MISSING_REQUIRED_ID",
          expected: `a node with @id fragment ${fragment}`,
          actual: `fragments present: ${[...fragments].sort().join(", ") || "(none)"}`,
        }),
      );
    }
  }

  // The page node (@id ending #webpage) must carry every property the group lists. No page node at all is a miss too.
  const pageNode = nodes.find((node) => fragmentOf(node) === "#webpage");
  for (const property of spec.requiredPageProperties ?? []) {
    const value = pageNode?.[property];
    if (value === undefined || value === null || value === "") {
      violations.push(
        violation({
          route,
          group,
          rule: "MISSING_REQUIRED_PROPERTY",
          expected: `#webpage node with ${property}`,
          actual: pageNode ? "property absent" : "no #webpage node",
        }),
      );
    }
  }

  const declared = new Set([...required, ...optional, ...forbidden, ...singleton]);
  for (const type of counts.keys()) {
    if (!declared.has(type)) {
      reviews.push(`${route} [${group}] UNKNOWN_TYPE: ${type} is not declared by this group's contract (REVIEW, not a failure)`);
    }
  }

  return { violations, reviews };
}

/**
 * Every artifact at once. `artifacts` is [{ route, nodes }].
 *
 * Route coverage is checked in both directions on purpose. A route matching no
 * rule is UNCLASSIFIED; a route matching several is AMBIGUOUS; and a group whose
 * measured route count moved is reported per its own countRule. That last check
 * is the guard that matters most: a generator that silently stops writing 200
 * review artifacts would otherwise leave every remaining route passing and the
 * run exiting 0.
 *
 * TWO COUNT RULES, because two kinds of group exist:
 *
 *   "exact" — the default. The route set changes only when a person edits this
 *     repo, so a change should stop and be acknowledged in the same commit.
 *
 *   "floor" — growth passes, shrinkage fails. For groups whose artifacts are
 *     written by an automated sync, where exact equality is not strictness but
 *     a self-inflicted outage: sync-google-reviews.yml runs `npm run
 *     validate:schema` (line 64) and then commits
 *     why-jvto__reviews__*.schema-output.json (lines 73-79), so an exact rule
 *     makes every genuinely new review fail the very workflow that produced it.
 *     Measured 2026-09-08: the contract was authored at 231 and a sync 20
 *     minutes later brought 233.
 *
 * Same reasoning as SOURCE_FLOORS in jvto-web's validate-public-route-contract:
 * a floor still catches the failure that actually matters, data disappearing.
 * Lowering a floor to make a run pass is disabling the guard, not maintaining it.
 */
export function validateArtifacts({ artifacts, contract }) {
  const violations = [...checkContractIntegrity(contract)];
  const reviews = [];
  const rules = contract?.classification?.rules ?? [];
  const groups = contract?.groups ?? {};
  const observed = new Map(Object.keys(groups).map((name) => [name, 0]));

  for (const artifact of artifacts) {
    const matches = matchingGroups(artifact.route, rules);

    if (matches.length === 0) {
      violations.push(`${artifact.route} [-] UNCLASSIFIED_ROUTE: expected exactly 1 matching group, actual 0`);
      continue;
    }
    if (matches.length > 1) {
      violations.push(
        `${artifact.route} [-] AMBIGUOUS_CLASSIFICATION: expected exactly 1 matching group, actual ${matches.length} (${matches.join(", ")})`,
      );
    }

    const group = matches[0];
    observed.set(group, (observed.get(group) ?? 0) + 1);
    const result = checkGroupContract({ route: artifact.route, group, spec: groups[group], nodes: artifact.nodes });
    violations.push(...result.violations);
    reviews.push(...result.reviews);
  }

  for (const [name, spec] of Object.entries(groups)) {
    const actual = observed.get(name) ?? 0;
    const declared = spec?.routeCount;
    if (typeof declared !== "number") {
      violations.push(`contract: group "${name}" declares no numeric routeCount`);
      continue;
    }
    if ((spec?.countRule ?? "exact") === "floor") {
      if (actual < declared) {
        violations.push(
          `- [${name}] ROUTE_COUNT_BELOW_FLOOR: expected at least ${declared} artifact routes, actual ${actual}. Growth is allowed for this group; shrinkage is not. Find out what stopped writing before lowering the floor.`,
        );
      }
      continue;
    }
    if (actual !== declared) {
      violations.push(
        `- [${name}] ROUTE_COUNT_DRIFT: expected ${declared} artifact routes, actual ${actual}. If ekosistem legitimately publishes a different number, change routeCount in the same commit and say why.`,
      );
    }
  }

  return { violations, reviews, classified: [...observed.entries()] };
}
