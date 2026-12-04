import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildRecords, classify, imageSize, labelStage, parseCsv, parsePhotos } from "../harvest-trip-photos.mjs";
import { cropBox, focusOf, hashDistance } from "../lib/image-measure.mjs";
import { nearDuplicates } from "../publish-trip-photos.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));

// File names are the stage authority; both upload eras parse.
{
  assert.deepEqual(classify("https://crew.jvto.me/storage/trip-photos/jvto-3777-destmount-bromo-1-cXmCYZyf.jpg"), {
    stage: "destination", destinationToken: "mount-bromo", destinationSlug: "mount-bromo",
  });
  assert.deepEqual(classify("https://crew.jvto.me/storage/trip-photos/jvto-3743-desttumpak-sewu-waterfall-1-z2ZVNezO.jpg").destinationSlug, "tumpak-sewu-waterfall");
  assert.deepEqual(classify("https://i.ibb.co/xcdHv34/KLOOK-3474-dest-Mount-Ijen-1.jpg").destinationSlug, "ijen-crater");
  assert.equal(classify("https://crew.jvto.me/storage/trip-photos/klook-3306-pickup-0-nKNWYZUQ.jpg").stage, "pickup");
  assert.equal(classify("https://i.ibb.co/Y7CMfS4N/KLOOK-3474-medical-4.jpg").stage, "medical");
  assert.equal(classify("https://crew.jvto.me/storage/trip-photos/jvto-3731-drop-3-Bsvh1Qek.jpg").stage, "drop");
  assert.equal(classify("https://example.com/whatever.jpg").stage, null);
}

// Labels: sheet vocabulary, and the colon inside https:// survives.
{
  assert.equal(labelStage("Foto Penjemputan").stage, "pickup");
  assert.equal(labelStage("Foto Drop/Pemulangan").stage, "drop");
  assert.equal(labelStage("Medical Checkup").stage, "medical");
  assert.equal(labelStage("Madakaripura Waterfall").slug, "madakaripura-waterfall");
  assert.deepEqual(parsePhotos("Mount Ijen: https://a.test/x.jpg\n\nbroken line\n"), [{ label: "Mount Ijen", url: "https://a.test/x.jpg" }]);
}

// A row: guest name and caption never reach the record; a mislabelled photo is flagged, not fixed;
// an unpublished or unknown crew name leaves photographer null.
{
  const csv = [
    "No,Booking ID,Customer,Package,Package Code,Crew,Instagram Usernames,Listed By,Link Foto,Caption,Is Uploaded IG,Uploaded At IG,Is Uploaded FB,Uploaded At FB,Urutan",
    '1,KLOOK-3306,Guest Fullname,3 Days 2 Nights,package-SUB-3D2N-002,"GARAGE, Fauzi",x,Fauzi,"Mount Bromo: https://crew.jvto.me/storage/trip-photos/klook-3306-pickup-0-nKNWYZUQ.jpg\nMount Ijen: https://crew.jvto.me/storage/trip-photos/klook-3306-destmount-ijen-1-kofpdftE.jpg","Caption, with comma",TRUE,2026-09-01T07:25:23Z,TRUE,,',
    '2,JVTO-1,Other Guest,x,-,Toriq,,Toriq,"Mount Bromo: https://crew.jvto.me/storage/trip-photos/jvto-1-destmount-bromo-1-abcdefgh.jpg",c,FALSE,,FALSE,,',
  ].join("\n");
  const roster = [{ code: "fauzi", name: "Fauzi" }, { code: "boy", name: "Boy (Ahboy)" }];
  const productByPackage = new Map([["package-SUB-3D2N-002", "tours__from-surabaya__ijen-bromo-madakaripura-3d2n"]]);
  const recs = buildRecords(parseCsv(csv), { roster, productByPackage });
  assert.equal(recs.length, 3);
  const text = JSON.stringify(recs);
  for (const leaked of ["Guest Fullname", "Other Guest", "KLOOK-3306", "JVTO-1", "Caption, with comma"]) {
    assert.ok(!text.includes(leaked), `guest/booking data leaked: ${leaked}`);
  }
  assert.equal(recs[0].stage, "pickup");
  assert.equal(recs[0].labelMismatch, true);
  assert.equal(recs[1].labelMismatch, false);
  assert.equal(recs[1].destinationSlug, "ijen-crater");
  assert.equal(recs[0].photographer, "fauzi");
  assert.equal(recs[0].productSlug, "tours__from-surabaya__ijen-bromo-madakaripura-3d2n");
  assert.equal(recs[0].uploadDate, "2026-09-01");
  assert.equal(recs[2].photographer, null);
  assert.equal(recs[2].photographerUnmatched, "Toriq");
  assert.equal(recs[2].packageCode, null);
  assert.match(recs[0].bookingRef, /^[0-9a-f]{12}$/);
}

// Header-only size reads.
{
  const png = Buffer.alloc(32);
  png[0] = 0x89; png.write("PNG", 1, "ascii"); png.writeUInt32BE(1080, 16); png.writeUInt32BE(1350, 20);
  assert.deepEqual(imageSize(png), { width: 1080, height: 1350 });
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x05, 0x46, 0x04, 0x38, 0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(imageSize(jpg), { width: 1080, height: 1350 });
}

// The committed inventory: shape, no guest data, published crew only, approvals complete.
{
  const inv = readJson("1-knowledge-and-evidence-core/media/trip-photo-inventory.json");
  const people = readJson("1-knowledge-and-evidence-core/people-and-crew/people.json");
  const published = new Set(people.crew.roster.map((r) => r.code));
  const unpublished = new Set((people.crew.unpublished ?? []).map((r) => r.code));
  const allowed = new Set(["id", "bookingRef", "position", "sourceHost", "stage", "destinationSlug", "sheetLabel", "labelMismatch", "packageCode", "productSlug", "photographer", "photographerUnmatched", "crew", "uploadDate", "fetch", "width", "height", "sha256", "duplicateOf", "curation"]);
  const ids = new Set();
  assert.ok(inv.photos.length > 0);
  // Booking ids live in the source file names; none may survive anywhere in the committed file.
  const raw = readFileSync(path.join(root, "1-knowledge-and-evidence-core/media/trip-photo-inventory.json"), "utf8");
  assert.equal(raw.match(/(?:jvto|klook)-\d{3,}/i), null, "a booking id (or a source URL carrying one) is in the inventory");
  for (const p of inv.photos) {
    for (const k of Object.keys(p)) assert.ok(allowed.has(k), `${p.id}: unexpected key ${k}`);
    assert.match(p.id, /^tp-[0-9a-f]{12}$/);
    assert.ok(!ids.has(p.id), `duplicate id ${p.id}`); ids.add(p.id);
    assert.match(p.bookingRef, /^[0-9a-f]{12}$/);
    assert.ok(!/(?:jvto|klook)-\d+/i.test(p.bookingRef));
    if (p.photographer) assert.ok(published.has(p.photographer), `${p.id}: photographer ${p.photographer} is not published crew`);
    for (const c of p.crew) assert.ok(published.has(c) && !unpublished.has(c), `${p.id}: crew ${c} not published`);
    if (p.sha256 !== null) assert.match(p.sha256, /^[0-9a-f]{64}$/);
    assert.ok(["candidate", "approved", "rejected"].includes(p.curation.status));
    // Published = every unique fetched photo (owner 2026-12-03: filters are scripted facts, not taste).
    if (p.curation.status === "approved") assert.ok(p.sha256 && !p.duplicateOf, `${p.id}: approved photo must be fetched and unique`);
    if (p.sha256 && !p.duplicateOf && p.curation.status !== "approved") {
      // ...or as a measured near-duplicate of a published frame of the same trip (image-publishing skill, 2026-12-04).
      assert.match(p.curation.reason ?? "", /^(Owner rule |Near-duplicate of tp-[0-9a-f]{12} \(16x16 dHash, \d+ of 256 bits differ)/, `${p.id}: a unique photo is held back only under an owner rule or as a measured near-duplicate`);
      const keep = /^Near-duplicate of (tp-[0-9a-f]{12})/.exec(p.curation.reason)?.[1];
      if (keep) {
        const kept = inv.photos.find((q) => q.id === keep);
        assert.equal(kept?.curation.status, "approved", `${p.id}: its near-duplicate twin ${keep} must stay published`);
        assert.equal(kept.bookingRef, p.bookingRef, `${p.id}: near-duplicates are only measured within one trip`);
      }
    }
    if (p.curation.status === "rejected") assert.ok(p.curation.reason, `${p.id}: rejected needs a reason`);
  }
}

// Focus crop: the 4:3 window lands on the detailed band of a portrait, and is clamped inside the frame.
{
  const w = 8, h = 12;
  const px = Buffer.alloc(w * h, 100);
  for (let y = 8; y < 12; y++) for (let x = 0; x < w; x += 2) px[y * w + x] = 250; // detail in the bottom third
  const { axis, focus } = focusOf(px, w, h);
  assert.equal(axis, "y");
  assert.ok(focus > 0.6, `focus ${focus} should sit low`);
  assert.deepEqual(cropBox(1080, 1350, "y", 0.95), { w: 1080, h: 810, x: 0, y: 540 });
  assert.deepEqual(cropBox(1080, 1350, "y", 0.0), { w: 1080, h: 810, x: 0, y: 0 });
  assert.deepEqual(cropBox(1600, 900, "x", 0.5), { w: 1200, h: 900, x: 200, y: 0 });
  assert.equal(focusOf(Buffer.alloc(12, 0), 4, 3).axis, null);
}

// Near-duplicates: only within one trip, the larger original stays.
{
  assert.equal(hashDistance("f0", "0f"), 8);
  const photos = [
    { id: "tp-a", bookingRef: "r1", position: 1, width: 1080, height: 1350, h: "00" },
    { id: "tp-b", bookingRef: "r1", position: 2, width: 1440, height: 1920, h: "01" },
    { id: "tp-c", bookingRef: "r2", position: 1, width: 1080, height: 1350, h: "00" },
  ];
  assert.deepEqual(nearDuplicates(photos, (p) => p.h), [{ drop: "tp-a", keep: "tp-b", bits: 1 }]);
}

console.log("trip-photo-inventory.test.mjs: all assertions passed");
