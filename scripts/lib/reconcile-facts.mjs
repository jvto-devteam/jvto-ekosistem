// Decides which copy of a fact is wrong. See 1-knowledge-and-evidence-core/fact-review-and-ownership/fact-registry.json.
//
// For every fact: read the canonical value from its one home, find every other place that states the same
// fact (ekosistem hand-authored JSON, and optionally jvto-web source), and report the ones that differ,
// with the dates each side last changed so a human (or a rule) can tell a stale copy from a newer truth.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const REGISTRY = "1-knowledge-and-evidence-core/fact-review-and-ownership/fact-registry.json";
const SKIP_DIRS = new Set(["node_modules", "archive", "5-experience-engine", ".git", "state", "docs", "tina", "public", ".next"]);

function pick(node, pathExpr) {
  // "a.b[0].c", "profiles[platform=Trustpilot].rating"
  let cur = node;
  for (const part of pathExpr.split(".")) {
    const m = /^([^[]+)(?:\[([^\]]+)\])?$/.exec(part);
    if (!m) return undefined;
    cur = cur?.[m[1]];
    if (m[2] !== undefined) {
      if (/^\d+$/.test(m[2])) cur = cur?.[Number(m[2])];
      else {
        const [k, v] = m[2].split("=");
        cur = Array.isArray(cur) ? cur.find((x) => String(x?.[k]) === v) : undefined;
      }
    }
  }
  return cur;
}

const toNumber = (raw) => {
  const m = /(\d{1,3}(?:,\d{3})+|\d+(?:[.]\d+)?)/.exec(String(raw));
  return m ? Number(m[1].replace(/,/g, "")) : NaN;
};

function lastChanged(repoRoot, rel) {
  try {
    return execFileSync("git", ["-C", repoRoot, "log", "-1", "--format=%cs", "--", rel], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || "uncommitted";
  } catch {
    return "unknown";
  }
}

function listFiles(dir, accept, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) listFiles(full, accept, out);
    else if (accept(entry.name)) out.push(full);
  }
  return out;
}

export function reconcile({ root, webRoot = null, today = new Date() }) {
  const registry = JSON.parse(readFileSync(path.join(root, REGISTRY), "utf8"));
  const scopes = [];
  for (const top of readdirSync(root).filter((n) => /^[1-4]-/.test(n))) {
    for (const file of listFiles(path.join(root, top), (n) => n.endsWith(".json"))) scopes.push({ repo: root, file });
  }
  if (webRoot && existsSync(path.join(webRoot, "src"))) {
    for (const file of listFiles(path.join(webRoot, "src"), (n) => /[.](?:ts|tsx)$/.test(n) && !/[.]test[.]/.test(n))) scopes.push({ repo: webRoot, file });
  }
  const texts = new Map();
  const read = (file) => (texts.has(file) ? texts.get(file) : (texts.set(file, readFileSync(file, "utf8")), texts.get(file)));

  const derivedFiles = new Map(Object.entries(registry.derived_copies?.files ?? {}).map(([f, why]) => [path.join(root, f), why]));
  const conflicts = [];
  const derived = [];
  const stale = [];
  const unresolved = [];
  for (const fact of registry.facts) {
    const canonicalFile = path.join(root, fact.canonical.file);
    let value;
    let verifiedAt;
    try {
      const doc = JSON.parse(readFileSync(canonicalFile, "utf8"));
      const raw = pick(doc, fact.canonical.path);
      value = fact.canonical.number ? toNumber(raw) : Number(raw);
      if (fact.canonical.dateAt) verifiedAt = pick(doc, fact.canonical.dateAt);
      if (fact.canonical.reverify) fact.reverifyAt = pick(doc, fact.canonical.reverify);
    } catch {
      value = NaN;
    }
    if (!Number.isFinite(value)) {
      unresolved.push({ id: fact.id, why: `canonical value not found at ${fact.canonical.file} :: ${fact.canonical.path}` });
      continue;
    }
    if (fact.maxAgeDays && verifiedAt) {
      const age = Math.floor((today - new Date(verifiedAt)) / 86400000);
      if (age > fact.maxAgeDays) stale.push({ id: fact.id, verifiedAt, ageDays: age, maxAgeDays: fact.maxAgeDays, reverifyAt: fact.reverifyAt });
    }
    const canonicalDate = lastChanged(root, fact.canonical.file);
    const regexes = fact.patterns.map((p) => new RegExp(p, "gi"));
    for (const scope of scopes) {
      if (scope.file === canonicalFile) continue;
      const text = read(scope.file);
      for (const re of regexes) {
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(text))) {
          const found = toNumber(m[1]);
          if (found === value) continue;
          const line = text.slice(0, m.index).split("\n").length;
          const rel = path.relative(scope.repo, scope.file).split(path.sep).join("/");
          const copyDate = lastChanged(scope.repo, rel);
          (derivedFiles.has(scope.file) ? derived : conflicts).push({
            id: fact.id,
            tier: fact.tier,
            found,
            canonical: value,
            where: `${scope.repo === root ? "ekosistem" : "web"}:${rel}:${line}`,
            copyChanged: copyDate,
            canonicalChanged: canonicalDate,
            note: derivedFiles.get(scope.file),
            verdict: copyDate !== "unknown" && canonicalDate !== "unknown" && copyDate > canonicalDate ? "REVIEW" : "STALE-COPY",
          });
        }
      }
    }
  }
  return { conflicts, derived, stale, unresolved, facts: registry.facts.length, scanned: scopes.length };
}
