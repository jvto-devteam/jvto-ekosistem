// Fields jvto-web reads instead of typing (web-authoring-drift round4, 2026-11-25): the footer office
// address lines, the brand used for og:site_name, and the /verify-jvto sub-navigation hub label.
// Removing one makes that text vanish from the live site (G3), so each is pinned here.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const json = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), "utf8"));

{
  const org = json("1-knowledge-and-evidence-core/organization-identity/organization.json");
  assert.equal(org.brandName, "Java Volcano Tour Operator", "brandName feeds og:site_name on every page");
  assert.deepEqual(
    org.address.displayLines,
    ["Jl. Khairil Anwar No.102 A, Badean", "Bondowoso, East Java 68214, Indonesia"],
    "footer office address lines",
  );
  assert.equal(org.address.streetAddress, "Jl. Khairil Anwar No.102 A", "PostalAddress street stays the schema value");
}

{
  const src = json("1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/verify-jvto.source.json");
  assert.equal(src.content.payload.pageContent.subNavLabel, "Proof library overview", "verify-jvto sub-nav hub link");
  assert.equal(src.meta?.navLabel, undefined, "no navLabel on the hub: it would rename its navbar search record");
  const out = json("5-experience-engine/public-website/pages/verify-jvto.website-output.json");
  assert.equal(out.page.content.payload.pageContent.subNavLabel, "Proof library overview", "rendered output carries it");
  // round5: breadcrumb steps and the sub-navigation heading of the five verify-jvto pages
  for (const [key, value] of [["crumbLabel", "Verify JVTO"], ["homeLabel", "Home"]]) {
    assert.equal(src.content.payload.pageContent[key], value, `verify-jvto ${key} in source`);
    assert.equal(out.page.content.payload.pageContent[key], value, `verify-jvto ${key} in rendered output`);
  }
}

// round6: breadcrumb names of pages whose navLabel would rename their search record, and the why-jvto menu badge
{
  for (const [name, value] of [["home", "Home"], ["destinations", "Destinations"]]) {
    const src = json(`1-knowledge-and-evidence-core/${name}/index.source.json`);
    assert.equal(src.content.payload.crumbLabel, value, `${name} crumbLabel in source`);
    assert.equal(src.meta?.navLabel, undefined, `${name}: no navLabel, it would rename its search record`);
    const out = json(`5-experience-engine/public-website/pages/${name}.website-output.json`);
    assert.equal(out.page.content.payload.crumbLabel, value, `${name} crumbLabel in rendered output`);
  }
  const badge = json("5-experience-engine/public-website/pages/why-jvto.website-output.json").page.content.payload.pageContent.chrome.verifyBadge;
  assert.equal(badge?.href, "/verify-jvto", "why-jvto verifyBadge href in rendered output");
  assert.ok(badge?.eyebrow && badge?.sub, "why-jvto verifyBadge eyebrow and sub in rendered output");
}

// round7: review permalink title, description, breadcrumb and page labels (jvto-web fills the {TOKENS} per record)
{
  const pl = json("5-experience-engine/public-website/pages/why-jvto__reviews.website-output.json").page.content.payload.pageContent.permalink;
  // Exact values: these are the words live on all 271 permalinks; a changed or missing key changes them silently.
  assert.deepEqual(pl, {
    heading: "{NAME} Review",
    crumbLabel: "{NAME}'s review",
    notFoundTitle: "Review Not Found",
    title: "{NAME} – {STARS}Review of {BRAND}",
    titleWithPackage: "{NAME} – {STARS}Review: {PACKAGE}",
    stars: "{STAR}★ ",
    description: {
      head: "{RATING}{PLATFORM}review by {NAME}{WHEN} of {SUBJECT}",
      rating: "{STAR}-star ",
      platform: "{PLATFORM} ",
      when: " ({MONTH_YEAR})",
      subjectWithPackage: "{BRAND}'s {PACKAGE}",
      subject: "a private volcano tour with {BRAND}",
      crew: ", guided by {NAMES}",
      listSeparator: ", ",
      listLastSeparator: " and ",
      end: ".",
      cta: " Read the full review.",
    },
    labels: {
      postedOn: "Posted on {DATE}",
      via: "via {PLATFORM}",
      crewHeading: "Crew named in this review",
      packageHeading: "Related Tour Package",
      packageLink: "View Tour Details →",
    },
  }, "review permalink templates in rendered output");
}

console.log("organization-display-fields.test.mjs: all assertions passed");
