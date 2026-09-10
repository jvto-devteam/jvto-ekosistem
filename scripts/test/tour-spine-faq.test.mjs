import assert from "node:assert/strict";
import { compileTourSpineFaq } from "../generate-tour-spine-faq.mjs";

const GENERATED_AT = "2026-01-01T00:00:00.000Z";

function canonicalFixture(overrides = {}) {
  return {
    organization: {
      legalName: "PT Java Volcano Rendezvous",
      identifiers: [
        { type: "NIB", value: "1102230032918" },
        { type: "AHU", value: "AHU-0010187.AH.01.01.TAHUN 2023", dateIssued: "2023-02-08" },
      ],
    },
    credentials: {
      credentials: [
        { key: "bbksda-se-35", value: "SE.35/K2/BIDTEK.1/KSA/1/2024" },
        { key: "bbksda-se-1658", value: "SE.1658/K2/BIDTEK.1/KSA/9/2024" },
      ],
    },
    partners: { partners: [{ key: "isic", providerId: "259268" }] },
    reviewPlatforms: {
      profiles: [
        { platform: "Trustpilot", rating: 4.8, reviewCount: 51, verifiedAt: "2026-05-09" },
        { platform: "Google Maps", rating: 4.9, reviewCount: 169, verifiedAt: "2026-09-09" },
        { platform: "TripAdvisor", rating: 4.95, reviewCount: 21, verifiedAt: "2026-04-22" },
        { platform: "GetYourGuide", rating: null, reviewCount: null, verifiedAt: null },
      ],
    },
    ...overrides,
  };
}

function sourceFixture(items) {
  return { schema_version: "jvto/source/tour-spine-faq/v1", route_family: "tour-detail", items };
}

// --- Block 1: a declared fact substitutes and leaves no placeholder ---------
{
  const source = sourceFixture([
    {
      id: "tour-licensed-operator",
      question: "Is JVTO a licensed Indonesian tour operator?",
      answer_template: "NIB {{organization.nib}}.",
      facts: ["organization.nib"],
      applies_when: "always",
      status: "published",
    },
  ]);

  const out = compileTourSpineFaq({ source, canonical: canonicalFixture(), generatedAt: GENERATED_AT });

  assert.equal(out.items[0].answer, "NIB 1102230032918.");
  assert.doesNotMatch(out.items[0].answer, /\{\{/);
  assert.equal(out.item_count, 1);
  assert.equal(out.schema_version, "jvto/output/tour-spine-faq/v1");
  assert.deepEqual(out.items[0].source_trace.fact_keys, ["organization.nib"]);
}

console.log("tour-spine-faq.test.mjs: all assertions passed");
