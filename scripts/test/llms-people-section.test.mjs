#!/usr/bin/env node
/**
 * llms-people-section.test.mjs
 *
 * public/llms.txt is what an AI reads first. The named people behind JVTO
 * (founder, screening physician) used to appear there only as a credential
 * label. This test pins the "Named People and Their Evidence" section to the
 * structured profile in people.json and to the hashes in the assets inventory,
 * so the section cannot drift from either.
 *
 * Run after: npm run render:web-content && npm run render:llms
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const llms = await readFile("public/llms.txt", "utf8");
const people = JSON.parse(await readFile("1-knowledge-and-evidence-core/people-and-crew/people.json", "utf8"));
const inv = JSON.parse(
  await readFile("1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json", "utf8"),
).assets_inventory;
const sha = (slug) => inv.find((a) => a.slug === slug).sha256.toLowerCase();

const start = llms.indexOf("## Named People and Their Evidence");
assert.ok(start >= 0, "llms.txt must have a 'Named People and Their Evidence' section");
const end = llms.indexOf("\n## ", start + 5);
const section = llms.slice(start, end);
const sam = people.leadership[0];
const doc = people.medicalPartner;

{
  assert.match(section, /\*\*Agung Sambuko\*\*/);
  assert.ok(section.includes("Mr. Sam") && section.includes("Bripka Agung Sambuko"), "founder aliases missing");
  assert.ok(section.includes(sam.policeAssignment.instrument), "SPRIN POLPAR number missing");
  assert.ok(section.includes(sam.policeAssignment.issued), "SPRIN POLPAR issue date missing");
  assert.ok(section.includes(sha("sprin-polpar")), "SPRIN POLPAR hash missing");
  assert.ok(section.includes(sam.hpwkiPosition.decree) && section.includes("Supervisory"), "HPWKI position missing");
  assert.ok(section.includes(sha("hpwki-approval")), "HPWKI decree hash missing");
  assert.ok(section.includes("9.4") && section.includes("Booking.com"), "Booking.com 2015 award missing");
  assert.ok(section.includes(sha("booking-2015-plaque")), "Booking.com plaque hash missing");
  assert.ok(section.includes(sha("agung-sambuko-portrait-jpg")), "portrait hash missing");
  assert.ok(section.includes(sha("group-at-jvto-office")) && section.includes(sha("guest-welcome-evening")), "office photo hashes missing");
  assert.ok(section.includes("news.detik.com"), "Detik article missing");
  // The company escort order must not be presented as his personal credential.
  assert.match(section, /escort order for PT Java Volcano Rendezvous/);
  // He sits in the supervisory organ only.
  assert.doesNotMatch(section, /HPWKI[^.\n]*\b(chair|ketua|secretary|treasurer)\b/i);
  // No personal identifiers.
  assert.doesNotMatch(section, /NRP|8207\d+|82071412/);
}

{
  assert.match(section, /\*\*Dr\. Ahmad Irwandanu\*\*/);
  assert.ok(section.includes(doc.credentials.sip), "SIP number missing");
  assert.ok(section.includes(doc.credentials.str), "STR number missing");
  assert.ok(section.includes("Baratha Hotel"), "screening location missing");
  assert.ok(section.includes(sha("ijen-screening-hotel-03")), "screening photo hash missing");
}

// Every file in the proof inventory is in llms.txt (inline in a named-people line or in the Evidence Index), with its hash;
// every blog route of the feed has a line; the Radar Jember article carries the owner-recorded date.
{
  for (const asset of inv) {
    assert.ok(llms.includes(asset.sha256.toLowerCase()), `llms.txt must carry the SHA-256 of ${asset.slug}`);
  }
  const feed = JSON.parse(await readFile("5-experience-engine/knowledge-feed/public-web-content.feed-output.json", "utf8"));
  for (const r of (feed.records ?? feed).filter((x) => x.route.startsWith("/blog/"))) {
    assert.ok(llms.includes(`(https://javavolcano-touroperator.com${r.route})`), `llms.txt must list blog ${r.route}`);
  }
  assert.ok(llms.includes("Polpar Dibentuk untuk Mendukung Ijen Geopark — Radar Jember / Jawa Pos — 2021-03-24"), "Radar date");
}

console.log("llms-people-section.test.mjs: all assertions passed");
