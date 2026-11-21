// The menu check of verify-live-parity.mjs must fail on a page whose family menu (<aside>) is empty,
// also when the footer still links the same pages by the same names.
// A local server serves a fixture page; the real script runs against it (asynchronously, because the
// server lives on this process's event loop).
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";

const FAMILIES = ["/why-jvto", "/policy", "/travel-guide"];
const WITHOUT_MENU = ["/why-jvto/our-team"]; // same list as PAGES_WITHOUT_MENU in the script
const script = readFileSync("scripts/verify-live-parity.mjs", "utf8");
for (const route of WITHOUT_MENU) assert.ok(script.includes(`"${route}"`), `script no longer excludes ${route}; update this test`);
const allow = existsSync("scripts/verify-live-parity.allow.json") ? JSON.parse(readFileSync("scripts/verify-live-parity.allow.json", "utf8")) : {};

const index = JSON.parse(readFileSync("5-experience-engine/manifests/route-output-index.json", "utf8")).routes;
const named = index
  .filter((e) => e.websiteOutput && FAMILIES.includes(`/${e.route.split("/")[1]}`) && e.route.split("/").length <= 3)
  .map((e) => ({ route: e.route, label: JSON.parse(readFileSync(e.websiteOutput, "utf8")).page?.navLabel }))
  .filter((e) => e.label);
assert.ok(named.length >= 20, `expected the three menu families to carry names, got ${named.length}`);
// Pages the script must report: not a hub, not known to lack the menu, not excused in the allow file.
const expected = named.filter((e) => !FAMILIES.includes(e.route) && !WITHOUT_MENU.includes(e.route) && !allow[e.route]).length;
assert.ok(expected >= 15, `expected at least 15 menu pages, got ${expected}`);

const links = named.map((e) => `<a href="${e.route}"><span>${e.label.replace(/&/g, "&amp;")}</span></a>`).join("");
let fixture = "";
const server = createServer((req, res) => {
  res.writeHead(200, { "content-type": "text/html" });
  res.end(fixture);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;

const menuFailures = () =>
  new Promise((resolve) => {
    const child = spawn(process.execPath, ["scripts/verify-live-parity.mjs", `--base=${base}`, "--retries=1"]);
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.on("close", () => resolve(out.split("\n").filter((line) => line.startsWith("FAIL") && line.includes("menu link"))));
  });

try {
  {
    // Menu present in the sidebar: no page reports a missing menu link.
    fixture = `<html><body><aside><nav>${links}</nav></aside><main>page</main></body></html>`;
    assert.equal((await menuFailures()).length, 0, "menu present: no menu-link failure expected");
  }
  {
    // No menu anywhere, HTTP 200: every menu page is reported.
    fixture = "<html><body><main>page</main></body></html>";
    assert.equal((await menuFailures()).length, expected, `no menu: expected ${expected} pages reported`);
  }
  {
    // Sidebar empty but the footer links every page by name (what production does for why-jvto):
    // the footer must not satisfy the check.
    fixture = `<html><body><aside><nav></nav></aside><main>page</main><footer>${links}</footer></body></html>`;
    assert.equal((await menuFailures()).length, expected, `footer only: expected ${expected} pages reported`);
  }
} finally {
  server.close();
}

console.log("verify-live-parity-menu.test.mjs: all assertions passed");
