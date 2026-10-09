import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const contractsDir = path.join(root, "2-product-and-commercial-core/tour-products");
const toursDir = path.join(root, "1-knowledge-and-evidence-core/tours");

const contracts = readdirSync(contractsDir)
  .filter((f) => f.endsWith(".product-contract.json"))
  .map((f) => JSON.parse(readFileSync(path.join(contractsDir, f), "utf8")));

const activeFrom = (origin) => contracts.filter((c) => c.originCity === origin && c.status === "active").length;

// The hub titles state how many packages the page lists. That number is typed by hand,
// so it must equal the number of active contracts for that origin. Surabaya printed
// "12" while 13 contracts were active, 13 pages were in the sitemap and the page's own
// {PACKAGE_COUNT_SURABAYA} resolved to 13.
{
  const cases = [
    { file: "from-surabaya.source.json", origin: "Surabaya" },
    { file: "from-bali.source.json", origin: "Bali" },
  ];
  for (const { file, origin } of cases) {
    const src = JSON.parse(readFileSync(path.join(toursDir, file), "utf8"));
    const n = activeFrom(origin);
    assert.ok(n > 0, `${origin}: no active contracts found`);
    const want = `${n} Private Packages`;
    assert.ok(src.meta.browserTitle.includes(want), `${file}: meta.browserTitle says "${src.meta.browserTitle}", expected "${want}"`);
    assert.ok(src.seo.title.includes(want), `${file}: seo.title says "${src.seo.title}", expected "${want}"`);
  }
}

// answerFirst must keep using the live token, never a typed-in count.
{
  for (const [file, token] of [["from-surabaya.source.json", "{PACKAGE_COUNT_SURABAYA}"], ["from-bali.source.json", "{PACKAGE_COUNT_BALI}"]]) {
    const src = JSON.parse(readFileSync(path.join(toursDir, file), "utf8"));
    assert.ok(src.meta.answerFirst.includes(token), `${file}: answerFirst lost its ${token} token`);
    assert.ok(!/\bJVTO runs \d+ private itineraries/.test(src.meta.answerFirst), `${file}: answerFirst has a typed-in package count`);
  }
}

console.log("package-count-titles.test.mjs: all assertions passed");
