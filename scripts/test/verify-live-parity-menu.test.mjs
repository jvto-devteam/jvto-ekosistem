// The menu check of verify-live-parity.mjs must fail on a page whose family menu is empty.
// A local server serves a fixture page; the real script runs against it (asynchronously, because the
// server lives on this process's event loop).
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const FAMILIES = ["/why-jvto", "/policy", "/travel-guide"];
const index = JSON.parse(readFileSync("5-experience-engine/manifests/route-output-index.json", "utf8")).routes;
const named = index
  .filter((e) => e.websiteOutput && FAMILIES.includes(`/${e.route.split("/")[1]}`))
  .map((e) => ({ route: e.route, label: JSON.parse(readFileSync(e.websiteOutput, "utf8")).page?.navLabel }))
  .filter((e) => e.label);
assert.ok(named.length >= 20, `expected the three menu families to carry names, got ${named.length}`);

const menu = named.map((e) => `<a href="${e.route}"><span>${e.label.replace(/&/g, "&amp;")}</span></a>`).join("");
let withMenu = true;
const server = createServer((req, res) => {
  res.writeHead(200, { "content-type": "text/html" });
  res.end(`<html><body><nav>${withMenu ? menu : ""}</nav><main>page</main></body></html>`);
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

{
  // Menu present: no page reports a missing menu link (the fixture lacks the other texts; not counted here).
  withMenu = true;
  assert.equal((await menuFailures()).length, 0, "menu present: no menu-link failure expected");
}
{
  // Menu empty with HTTP 200: every non-hub page of the three families is reported.
  withMenu = false;
  const expected = named.filter((e) => !FAMILIES.includes(e.route)).length;
  assert.equal((await menuFailures()).length, expected, `empty menu: expected ${expected} pages reported`);
}
server.close();

console.log("verify-live-parity-menu.test.mjs: all assertions passed");
