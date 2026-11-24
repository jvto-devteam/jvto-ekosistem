import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The chrome of the six /why-jvto pages (pill, file tag, FAQ heading, link labels) is authored in each
// page's own source under content.payload.pageContent.chrome, and jvto-web prints it without typing any
// of it (decision web-renders-never-authors). This pins the live wording in the sources and checks the
// rendered website-output carries the same object, which is what jvto-web reads.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));

const pages = [
  { file: "index", output: "why-jvto", pill: "Why JVTO · Hub", fileTag: "FILE 004 / WHY JVTO", faqTitle: "Why JVTO: Common Questions" },
  { file: "our-story", output: "why-jvto__our-story", pill: "Why JVTO · Our Story", fileTag: "FILE 004C", faqTitle: "Our Story: Common Questions" },
  { file: "the-jvto-difference", output: "why-jvto__the-jvto-difference", pill: "Why JVTO · The Difference", fileTag: "FILE 004A", faqTitle: "The JVTO Difference: Common Questions" },
  { file: "community-standards", output: "why-jvto__community-standards", pill: "Why JVTO · Community Standards", fileTag: "FILE 004E", faqTitle: "Community Standards: Common Questions" },
  { file: "our-team", output: "why-jvto__our-team", pill: "Why JVTO · Our Team", fileTag: "FILE 004D", faqTitle: "Our Team: Common Questions" },
  { file: "reviews", output: "why-jvto__reviews", pill: "Why JVTO · Reviews", fileTag: "FILE 004B", faqTitle: "Reviews: Common Questions" },
];

for (const p of pages) {
  const source = readJson(`1-knowledge-and-evidence-core/why-jvto/${p.file}.source.json`);
  const chrome = source.content?.payload?.pageContent?.chrome;
  {
    // Source: the live wording, one home per page.
    assert.ok(chrome, `${p.file}: content.payload.pageContent.chrome is missing`);
    assert.equal(chrome.pill, p.pill, `${p.file}: chrome.pill`);
    assert.equal(chrome.fileTag, p.fileTag, `${p.file}: chrome.fileTag`);
    assert.equal(chrome.faqTitle, p.faqTitle, `${p.file}: chrome.faqTitle`);
    assert.equal(chrome.faqEyebrow, "FAQ", `${p.file}: chrome.faqEyebrow`);
    // Every link slot carries a route; a slot without a label is named by the target page's navLabel.
    for (const [slot, link] of Object.entries(chrome.links ?? {})) {
      assert.ok(typeof link.href === "string" && link.href.startsWith("/"), `${p.file}: chrome.links.${slot}.href`);
    }
    assert.equal(chrome.links?.home?.label, "Home", `${p.file}: breadcrumb home label`);
  }
  {
    // Rendered output: jvto-web reads page.content.payload.pageContent.chrome from here.
    const out = readJson(`5-experience-engine/public-website/pages/${p.output}.website-output.json`);
    const rendered = out.page?.content?.payload?.pageContent?.chrome;
    assert.ok(rendered, `${p.output}: website-output lost pageContent.chrome (run render:web-content)`);
    assert.equal(rendered.pill, p.pill, `${p.output}: rendered chrome.pill`);
    assert.equal(rendered.fileTag, p.fileTag, `${p.output}: rendered chrome.fileTag`);
    assert.equal(rendered.faqTitle, p.faqTitle, `${p.output}: rendered chrome.faqTitle`);
  }
}

{
  // The hub pill has one home: the old hero-signals.eyebrow_pill (different dash, read by nothing) is gone.
  const hub = readJson("1-knowledge-and-evidence-core/why-jvto/index.source.json");
  const heroSignals = hub.content.payload.sections.find((s) => s.id === "hero-signals");
  assert.ok(heroSignals, "hub: hero-signals section is missing");
  assert.ok(!("eyebrow_pill" in heroSignals), "hub: hero-signals.eyebrow_pill came back; the pill lives in pageContent.chrome.pill");
}

console.log("why-jvto-chrome.test.mjs: all assertions passed");
