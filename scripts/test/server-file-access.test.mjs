import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const port = await new Promise((resolve) => {
  const s = net.createServer();
  s.listen(0, () => { const p = s.address().port; s.close(() => resolve(p)); });
});
const TOKEN = "test-token-" + Math.random().toString(36).slice(2);
const child = spawn(process.execPath, ["server.mjs"], { cwd: ROOT, env: { ...process.env, PORT: String(port), EKO_ADMIN_TOKEN: TOKEN }, stdio: "ignore" });
const base = `http://127.0.0.1:${port}`;
const file = (p, headers = {}) => fetch(`${base}/api/file?path=${encodeURIComponent(p)}`, { headers });

try {
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(`${base}/health`)).ok) break; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }

  // 1. every path jvto-web fetches over HTTP is still publicly readable
  {
    const publicPaths = [
      "1-knowledge-and-evidence-core/organization-identity/organization.json",
      "1-knowledge-and-evidence-core/organization-identity/entity-graph-schema-facts.json",
      "1-knowledge-and-evidence-core/organization-identity/external-entities.json",
      "1-knowledge-and-evidence-core/credentials-and-public-evidence/corroboration-ledger.json",
      "1-knowledge-and-evidence-core/credentials-and-public-evidence/ijen-crater-tour-requirements.json",
      "1-knowledge-and-evidence-core/credentials-and-public-evidence/review-platforms.json",
      "1-knowledge-and-evidence-core/credentials-and-public-evidence/reviews.json",
      "1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json",
      "1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-ssot.json",
      "1-knowledge-and-evidence-core/narrative-claims/narrative-claims.json",
      "1-knowledge-and-evidence-core/people-and-crew/people.json",
      "1-knowledge-and-evidence-core/destination-knowledge/ijen-crater.content.json",
      "5-experience-engine/knowledge-feed/tour-spine-faq.feed-output.json",
      "5-experience-engine/partner-feed/google-things-to-do.feed-output.json",
      "5-experience-engine/evidence-amplification/evidence-registry.public.output.json",
      "5-experience-engine/evidence-amplification/claim-registry.public.output.json",
      "5-experience-engine/json-ld/pages/travel-guide__ijen-health-screening.schema-output.json",
      "2-product-and-commercial-core/tour-products/tours__from-bali__bromo-ijen-3d2n.product-contract.json",
    ];
    for (const p of publicPaths) assert.equal((await file(p)).status, 200, `public path must stay readable: ${p}`);
  }

  // 2. internal data is not readable without the token
  {
    const internal = [
      "3-booking-and-journey-core/booking/booking-records.json",
      "5-experience-engine/partner-feed/channel-booking-summary.json",
      "4-operations-core/expense-management/booking-expense-records.json",
      "4-operations-core/operational-events/activities-master.json",
      "2-product-and-commercial-core/pricing-rules/cost-components.json",
      "4-operations-core/crew-assignment/crew-roster-from-bookings.json",
      "package.json",
      "server.mjs",
      ".git/config",
      "state/goals.json",
      // Full registries: internal-only records and wiki/raw source paths (public projections are allowlisted instead).
      "5-experience-engine/evidence-amplification/evidence-registry.output.json",
      "5-experience-engine/evidence-amplification/claim-registry.output.json",
      // destination-knowledge: only <slug>.content.json is fetched by jvto-web; the rest is internal
      // (activity-profiles carries jeep/ticket costs and backoffice refs; read locally by the render only).
      "1-knowledge-and-evidence-core/destination-knowledge/destination-activity-profiles.json",
      "1-knowledge-and-evidence-core/destination-knowledge/destinations-master.json",
      "1-knowledge-and-evidence-core/destination-knowledge/ijen-incidents.json",
    ];
    for (const p of internal) assert.equal((await file(p)).status, 403, `internal path must be blocked: ${p}`);
    assert.equal((await fetch(`${base}/api/tree`)).status, 403, "/api/tree must be admin-only");
  }

  // 3. traversal and near-miss names do not slip through the allowlist
  {
    for (const p of [
      "../package.json",
      "1-knowledge-and-evidence-core/people-and-crew/../../3-booking-and-journey-core/booking/booking-records.json",
      "1-knowledge-and-evidence-core/people-and-crew/people.json.bak",
      "2-product-and-commercial-core/pricing-rules/cost-components.json",
    ]) {
      const s = (await file(p)).status;
      assert.ok(s === 403 || s === 400 || s === 404 || s === 500, `traversal/near-miss must not be 200: ${p} -> ${s}`);
      assert.notEqual(s, 200, p);
    }
  }

  // 4. the admin token (header or cookie) opens everything; a wrong token does not
  {
    assert.equal((await file("3-booking-and-journey-core/booking/booking-records.json", { "x-eko-token": TOKEN })).status, 200);
    assert.equal((await file("3-booking-and-journey-core/booking/booking-records.json", { cookie: `eko_token=${TOKEN}` })).status, 200);
    assert.equal((await file("3-booking-and-journey-core/booking/booking-records.json", { "x-eko-token": TOKEN + "x" })).status, 403);
    assert.equal((await fetch(`${base}/api/tree`, { headers: { "x-eko-token": TOKEN } })).status, 200);
    assert.equal((await fetch(`${base}/_auth?token=wrong`, { redirect: "manual" })).status, 403);
    const ok = await fetch(`${base}/_auth?token=${TOKEN}`, { redirect: "manual" });
    assert.equal(ok.status, 302);
    assert.match(ok.headers.get("set-cookie") || "", /eko_token=.*HttpOnly/);
  }

  // 5. the non-file endpoints jvto-web uses are untouched
  {
    assert.equal((await fetch(`${base}/health`)).status, 200);
    assert.equal((await fetch(`${base}/api/website/routes`)).status, 200);
    assert.equal((await fetch(`${base}/api/website/page?route=/travel-guide/ijen-health-screening`)).status, 200);
    assert.equal((await fetch(`${base}/api/schema/page?route=/travel-guide/ijen-health-screening`)).status, 200);
    const searchIndex = await fetch(`${base}/api/search-index`);
    assert.equal(searchIndex.status, 200);
    const searchBody = await searchIndex.json();
    assert.ok(searchBody.payload.records.some((record) => record.type === "tour"));
    assert.ok(searchBody.payload.records.some((record) => record.type === "trust"));
  }

  // 6. guard against drift: literal paths jvto-web fetches (sibling checkout, when present) all match the allowlist
  {
    const dir = path.resolve(ROOT, "..", "jvto-web", "src", "lib", "ecosystemContent");
    if (fs.existsSync(dir)) {
      const wanted = new Set();
      for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".ts"))) {
        const text = fs.readFileSync(path.join(dir, f), "utf8");
        if (!text.includes("/api/file")) continue; // only files that fetch over HTTP
        for (const m of text.matchAll(/"((?:1-knowledge-and-evidence-core|2-product-and-commercial-core|5-experience-engine)\/[^"]+\.json)"/g)) wanted.add(m[1]);
      }
      assert.ok(wanted.size >= 8, `expected to find the web readers' literal paths, found ${wanted.size}`);
      for (const p of wanted) {
        const r = await file(p);
        assert.notEqual(r.status, 403, `jvto-web fetches ${p} but the allowlist blocks it`);
        assert.ok(fs.existsSync(path.join(ROOT, p)), `jvto-web fetches ${p} but the file does not exist in this repo`);
      }
    }
  }

  // 7. a path the allowlist permits but that does not exist is a 404, and the answer never carries
  // the server's filesystem path (it used to be a 500 whose message was the raw ENOENT text).
  {
    const missing = await file("1-knowledge-and-evidence-core/destination-knowledge/does-not-exist.content.json");
    assert.equal(missing.status, 404, "missing allowlisted file must be 404, not 500");
    const body = await missing.text();
    assert.ok(!body.includes(ROOT) && !/\/var\/www|ENOENT/.test(body), `error body must not expose server paths: ${body}`);
  }
} finally {
  child.kill();
}

console.log("server-file-access.test.mjs: all assertions passed");
