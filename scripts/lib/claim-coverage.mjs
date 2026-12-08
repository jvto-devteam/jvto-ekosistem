// Claim coverage for the core trust routes (S-CORE, plan §6.3).
//
// Walks the hand-authored source of each core route and splits every visible
// string into paragraphs. A paragraph is "trust-critical" when it states
// something a traveler relies on to decide (identity, licences, police,
// medical screening, crew, money, cancellation, closures, verification).
// Every trust-critical paragraph must sit under an object that carries
// `claimIds`, and every one of those ids must resolve to a ClaimRecord with at
// least one evidenceId. No paragraph may carry a superlative or a uniqueness
// claim. The test (scripts/test/claim-coverage.test.mjs) asserts zero of both;
// `node scripts/lib/claim-coverage.mjs` prints the per-route table.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const K = "1-knowledge-and-evidence-core";

export const CORE_ROUTES = [
  ["/", `${K}/home/index.source.json`],
  ["/entity", `${K}/organization-identity/external-entities.json`],
  ["/why-jvto", `${K}/why-jvto/index.source.json`],
  ["/why-jvto/the-jvto-difference", `${K}/why-jvto/the-jvto-difference.source.json`],
  ["/verify-jvto", `${K}/credentials-and-public-evidence/verify-jvto-pages/verify-jvto.source.json`],
  ["/verify-jvto/legal", `${K}/credentials-and-public-evidence/verify-jvto-pages/legal.source.json`],
  ["/verify-jvto/police-safety", `${K}/credentials-and-public-evidence/verify-jvto-pages/police-safety.source.json`],
  ["/verify-jvto/press-recognition", `${K}/credentials-and-public-evidence/verify-jvto-pages/press-recognition.source.json`],
  ["/verify-jvto/history-artifacts", `${K}/credentials-and-public-evidence/verify-jvto-pages/history-artifacts.source.json`],
  ["/travel-guide/ijen-health-screening", `${K}/travel-guide/ijen-health-screening.source.json`],
  ["/travel-guide/safety-on-tours", `${K}/travel-guide/safety-on-tours.source.json`],
  ["/travel-guide/weather-and-closures", `${K}/travel-guide/weather-and-closures.source.json`],
  ["/policy/booking-payment-cancellation", `${K}/policies/booking-payment-cancellation.source.json`],
  ["/policy/inclusions-exclusions", `${K}/policies/inclusions-exclusions.source.json`],
  ["/contact", `${K}/contact/index.source.json`],
];

// Keys whose string values are never shown to a reader as prose.
const NON_VISIBLE_KEYS = new Set([
  "schema_version", "source_type", "domain", "slug", "route", "canonicalRoute", "id", "key", "href", "src", "url",
  "image", "imageUrl", "icon", "owner", "status", "reviewStatus", "lastReviewed", "schemaTypes", "faqKey", "format",
  "type", "evidenceDocumentSlugs", "evidenceIds", "claimIds", "output_targets", "source_trace", "note", "navOrder",
  "layout", "section", "idBase", "sameAs", "logo", "path", "sha256", "provenance", "lastVerified", "variant",
  "tone", "scope", "migration_note", "generated_at", "source_files", "anchor", "target", "proofIds", "tokens",
  "entityId", "@id", "@type", "sourceNote", "alt", "aria", "file", "filename", "preview", "kind", "category", "roleKey", "role",
]);

const TRUST_CRITICAL = new RegExp(
  [
    "\\bsafe(ty)?\\b", "polic", "polpar", "\\bsprin\\b", "screening", "medical", "physician", "\\bdoctor\\b", "\\bdr\\.",
    "surat sehat", "health", "licen[cs]", "\\bnib\\b", "\\btdup\\b", "\\bahu\\b", "\\bnpwp\\b", "registered", "registration",
    "\\bguides?\\b", "\\bdrivers?\\b", "\\bcrew\\b", "deposit", "refund", "cancel", "credit", "balance payment",
    "closure", "closed", "plan b", "verif", "evidence", "accountab", "responsib", "insurance", "certificate",
    "bbksda", "hpwki", "\\bse\\.\\d", "legal entity", "\\bpt java volcano", "reschedul", "inclusion", "included",
  ].join("|"),
  "i",
);

// Superlatives and uniqueness claims: none may appear on a core route.
export const SUPERLATIVE = new RegExp(
  [
    "\\bsafest\\b", "\\bbest\\b", "#1\\b", "number one", "no\\.? ?1\\b", "\\bonly (operator|tour operator|company|one)\\b",
    "\\bno other\\b", "maximum safety", "guaranteed safe", "world[- ]class", "unmatched", "unrivall?ed", "most trusted",
    "\\bleading\\b", "\\bpremier\\b", "top[- ]rated", "\\b100% (safe|private|guaranteed)", "industry[- ]leading",
    "second to none", "unparalleled", "\\bunique(ly)?\\b", "\\bfinest\\b", "highest (standard|level)", "peace of mind",
    "hassle[- ]free", "top[- ]notch", "\\bnumber[- ]one\\b", "region's only", "the only\\b",
  ].join("|"),
  "i",
);

// Lines quoting a forbidden phrase in order to deny it ("does not guarantee",
// "No ... cannot be guaranteed") are allowed; so are table/heading separators.
const NEGATION_CONTEXT = /\b(not|never|no|cannot|can't|does not|do not|isn't|without)\b/i;

function isProse(value) {
  if (typeof value !== "string") return false;
  const text = value.trim();
  if (text.length < 25) return false;
  if (/^(https?:\/\/|\/)\S*$/.test(text)) return false;
  if (!/\s/.test(text)) return false;
  return true;
}

function paragraphs(text) {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/^[-*>#\s|]+/, "").trim())
    .filter((p) => p.length >= 25 && !/^-{3,}$/.test(p) && !/^\|?[\s:|-]+\|?$/.test(p));
}

/** Every visible paragraph of a source document, with the claimIds in force where it sits. */
export function visibleParagraphs(doc) {
  const out = [];
  const visit = (node, keyPath, claimIds) => {
    if (Array.isArray(node)) {
      node.forEach((item, i) => visit(item, `${keyPath}[${i}]`, claimIds));
      return;
    }
    if (node && typeof node === "object") {
      const own = Array.isArray(node.claimIds) && node.claimIds.length ? node.claimIds : null;
      const inForce = own ? [...new Set([...(claimIds ?? []), ...own])] : claimIds;
      for (const [key, value] of Object.entries(node)) {
        if (NON_VISIBLE_KEYS.has(key) || key.endsWith("ClaimIds")) continue;
        // `<key>ClaimIds` beside a string or string list (e.g. `ledeClaimIds` next to
        // `lede`) attaches claims to that one field without covering its siblings.
        const sibling = Array.isArray(node[`${key}ClaimIds`]) ? node[`${key}ClaimIds`] : null;
        if (sibling) {
          visit(value, keyPath ? `${keyPath}.${key}` : key, [...new Set([...(inForce ?? []), ...sibling])]);
          continue;
        }
        // The page meta copied into content.payload.meta is not rendered twice; the
        // top-level meta is the one the renderer reads.
        if ((key === "meta" || key === "frontmatter") && keyPath.endsWith("payload")) continue;
        if (key === "seo") continue;
        visit(value, keyPath ? `${keyPath}.${key}` : key, inForce);
      }
      return;
    }
    if (isProse(node)) {
      for (const p of paragraphs(node)) out.push({ path: keyPath, text: p, claimIds: claimIds ?? [] });
    }
  };
  visit(doc, "", null);
  return out;
}

export const words = (text) => (text.match(/[A-Za-z0-9][A-Za-z0-9'’.-]*/g) ?? []).length;

export function auditRoute(route, doc, claimById) {
  const paras = visibleParagraphs(doc);
  const superlatives = [];
  const uncovered = [];
  const unresolved = [];
  const claimIds = new Set();
  const claimPaths = new Map();
  let trustCritical = 0;
  for (const p of paras) {
    // A row of links ("→ [Reviews](/why-jvto/reviews) | → [Our Team](...)") states nothing.
    const linkless = p.text.replace(/\[([^\]]*)\]\([^)]*\)/g, "").replace(/[→|·\s]+/g, " ").trim();
    if (!linkless) continue;
    const sup = p.text.match(SUPERLATIVE);
    if (sup && !(NEGATION_CONTEXT.test(p.text) && /guarantee/i.test(sup[0]))) superlatives.push(`${p.path}: "${sup[0]}" in "${p.text.slice(0, 90)}"`);
    if (!TRUST_CRITICAL.test(p.text)) continue;
    trustCritical += 1;
    if (!p.claimIds.length) {
      uncovered.push(`${p.path}: "${p.text.slice(0, 100)}"`);
      continue;
    }
    for (const id of p.claimIds) {
      claimIds.add(id);
      if (!claimPaths.has(id)) claimPaths.set(id, p.path);
      const claim = claimById.get(id);
      if (!claim || !(claim.evidenceIds ?? []).length) unresolved.push(`${p.path}: ${id}`);
    }
  }
  return {
    route,
    paragraphs: paras.length,
    words: paras.reduce((n, p) => n + words(p.text), 0),
    trustCritical,
    covered: trustCritical - uncovered.length,
    claimIds: [...claimIds].sort(),
    claimPaths: Object.fromEntries(claimPaths),
    superlatives,
    uncovered,
    unresolved: [...new Set(unresolved)],
  };
}

export async function auditCoreRoutes(root = process.cwd()) {
  const readJson = async (rel) => JSON.parse(await readFile(path.join(root, rel), "utf8"));
  const registry = await readJson("5-experience-engine/evidence-amplification/claim-registry.output.json");
  const claimById = new Map((registry.records ?? []).map((c) => [c.claimId, c]));
  const results = [];
  for (const [route, file] of CORE_ROUTES) results.push(auditRoute(route, await readJson(file), claimById));
  return results;
}

/**
 * 15 routes x 6 traveler questions. A cell is answered on the page when a
 * paragraph there carries one of the question's claims; otherwise by the
 * traveler-questions panel, which states the question's lead claim and links its home route and first document.
 * The panel renders only on governance.json `travelerQuestionsRoutes` (audit pack 2026-12-08, owner choice C took it
 * off three routes): elsewhere a cell with no claim on the page is unanswered (`where: null`), not credited to a panel.
 */
export async function travelerMatrix(root = process.cwd()) {
  const readJson = async (rel) => JSON.parse(await readFile(path.join(root, rel), "utf8"));
  const claims = await readJson("5-experience-engine/evidence-amplification/claim-registry.output.json");
  const evidence = await readJson("5-experience-engine/evidence-amplification/evidence-registry.output.json");
  const claimById = new Map(claims.records.map((c) => [c.claimId, c]));
  const showable = new Map(evidence.records.map((r) => [
    r.evidenceId,
    r.approvedForPublicUse === true && r.publicDisposition !== "internal_only_privacy" && Boolean(r.title) && Boolean(r.documentUrl || r.verifyUrl),
  ]));
  const firstEvidence = (claimId) => (claimById.get(claimId)?.evidenceIds ?? []).find((id) => showable.get(id)) ?? null;
  const questions = claims.travelerQuestions?.questions ?? [];
  const governance = await readJson("1-knowledge-and-evidence-core/evidence-amplification/governance.json");
  const panelRoutes = new Set(governance.travelerQuestionsRoutes ?? []);
  const audits = await auditCoreRoutes(root);
  return audits.map((a) => ({
    route: a.route,
    cells: questions.map((q) => {
      const here = q.claimIds.find((id) => a.claimPaths[id]);
      const claimId = here ?? q.claimIds[0];
      return {
        questionId: q.id,
        question: q.question,
        claimId,
        evidenceId: firstEvidence(claimId),
        where: here ? a.claimPaths[here] : panelRoutes.has(a.route) ? `panel -> ${q.homeRoute}` : null,
        onPage: Boolean(here),
        answered: Boolean(claimId && firstEvidence(claimId) && (here || panelRoutes.has(a.route))),
        homeRoute: q.homeRoute,
      };
    }),
  }));
}

async function writeMatrix() {
  const matrix = await travelerMatrix();
  const cell = (c) =>
    c.answered
      ? `${c.claimId} → ${c.evidenceId ?? "—"}<br><sub>${c.onPage ? `page: ${c.where}` : c.where}</sub>`
      : `**unanswered** (no claim on the page, no panel; home: \`${c.homeRoute}\`)`;
  const answered = (c) => c.answered;
  const panelCells = (cells) => cells.filter((c) => c.answered && !c.onPage).length;
  const all = matrix.flatMap((r) => r.cells);
  const core14 = matrix.filter((r) => r.route !== "/").flatMap((r) => r.cells);
  const lines = [
    "# Core trust matrix: 15 routes x 6 traveler questions",
    "",
    "Generated by `node scripts/lib/claim-coverage.mjs --matrix` from the page sources and the claim/evidence registries; do not edit by hand.",
    "Cell = `claimId → evidenceId`, then where it is answered: a source path on the page, or the traveler-questions panel (rendered only on governance.json `travelerQuestionsRoutes`) that states the claim and links its home page and first document. A cell on a route without the panel and without the claim on the page is **unanswered**.",
    "",
    ...matrix[0].cells.map((c) => `- **${c.questionId}** ${c.question}`),
    "",
    `| Route | ${matrix[0].cells.map((c) => c.questionId).join(" | ")} |`,
    `|---|${matrix[0].cells.map(() => "---").join("|")}|`,
    ...matrix.map((row) => `| \`${row.route}\` | ${row.cells.map(cell).join(" | ")} |`),
    "",
    `Answered: **${all.filter(answered).length}/${all.length}** cells (${all.filter((c) => c.onPage).length} in the page's own sections, ${panelCells(all)} through the panel, ${all.filter((c) => !c.answered).length} unanswered).`,
    `The 14 trust routes without \`/\`: **${core14.filter(answered).length}/${core14.length}**. Homepage: ${matrix[0].cells.filter((c) => c.onPage).length}/6 in its own sections.`,
    "",
  ];
  const { writeFile } = await import("node:fs/promises");
  await writeFile("state/qa/core-trust-matrix.md", lines.join("\n"));
  console.log(`state/qa/core-trust-matrix.md: ${all.filter(answered).length}/${all.length} answered, ${all.filter((c) => c.onPage).length} on page`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]) && process.argv.includes("--matrix")) {
  await writeMatrix();
} else if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const results = await auditCoreRoutes();
  const verbose = process.argv.includes("--list");
  console.log("route | words | paras | trust-critical | covered | superlatives | claimIds");
  for (const r of results) {
    console.log(`${r.route} | ${r.words} | ${r.paragraphs} | ${r.trustCritical} | ${r.covered} | ${r.superlatives.length} | ${r.claimIds.join(",")}`);
    if (verbose) for (const line of [...r.superlatives.map((s) => `  SUP ${s}`), ...r.uncovered.map((u) => `  NOCLAIM ${u}`), ...r.unresolved.map((u) => `  UNRESOLVED ${u}`)]) console.log(line);
  }
  const t = results.reduce((a, r) => ({ w: a.w + r.words, tc: a.tc + r.trustCritical, c: a.c + r.covered, s: a.s + r.superlatives.length }), { w: 0, tc: 0, c: 0, s: 0 });
  console.log(`TOTAL | ${t.w} words | ${t.tc} trust-critical | ${t.c} covered | ${t.s} superlatives`);
}
