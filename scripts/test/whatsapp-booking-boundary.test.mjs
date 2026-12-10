// Booking channel, 2026-12-10: JVTO takes bookings and payments only on its website (checkout or the Booking ID
// payment page). WhatsApp +62 822 4478 8833 answers questions; it never takes a payment or confirms a booking
// (tours/index paymentSafety, policy "Website-only booking"). No test guarded this before: payment-policy-parity
// checks the deposit and cutoff only. This gate fails on any sentence that lets WhatsApp take a payment or a booking.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const read = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), "utf8"));

// "payment status" is a field the E-Voucher lists beside the WhatsApp contact, not a payment channel.
const ACTION = /\b(pay|paid|payment(?! status)|transfer|deposit|invoice|confirm(s|ed)? (your |the )?booking|book(ing)? (via|through|on|by) whatsapp)\b/i;
const BOUNDARY = /\b(never|not|only|questions?|does not|doesn't|cannot|no payment)\b/i;

/** Sentences in a text that put WhatsApp together with a payment/booking action and no boundary word. */
export function whatsappDefects(text) {
  return String(text)
    .split(/(?<=[.!?])\s+|\n+/)
    .filter((s) => /whats\s?app/i.test(s) && ACTION.test(s) && !BOUNDARY.test(s));
}

function strings(node, out = []) {
  if (typeof node === "string") out.push(node);
  else if (Array.isArray(node)) node.forEach((n) => strings(n, out));
  else if (node && typeof node === "object") Object.values(node).forEach((n) => strings(n, out));
  return out;
}

function files(dir, suffix, out = []) {
  for (const e of readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) files(rel, suffix, out);
    else if (e.name.endsWith(suffix)) out.push(rel);
  }
  return out;
}

// Injected defects.
{
  assert.deepEqual(whatsappDefects("WhatsApp +62 822 4478 8833 is for questions only."), []);
  assert.deepEqual(whatsappDefects("WhatsApp never takes a payment or confirms a booking."), []);
  assert.equal(whatsappDefects("Send the deposit by bank transfer and share the receipt on WhatsApp.").length, 1);
  assert.equal(whatsappDefects("Book via WhatsApp and we confirm within an hour.").length, 1);
  assert.deepEqual(whatsappDefects("The E-Voucher shows contact details for WhatsApp and email, and payment status."), []);
}

// Every CMS source and tour contract.
{
  const targets = [
    ...files("1-knowledge-and-evidence-core", ".source.json"),
    ...files("2-product-and-commercial-core/tour-products", ".product-contract.json"),
  ];
  assert.ok(targets.length >= 60, `expected the sources and contracts, found ${targets.length}`);
  const bad = [];
  for (const rel of targets) for (const s of strings(read(rel))) for (const d of whatsappDefects(s)) bad.push(`${rel}: ${d.slice(0, 120)}`);
  assert.deepEqual(bad, [], "a sentence lets WhatsApp take a payment or a booking");

  // The first booking step on both tour hubs sends the guest to the website.
  for (const hub of ["from-surabaya", "from-bali"]) {
    const src = JSON.stringify(read(`1-knowledge-and-evidence-core/tours/${hub}.source.json`));
    assert.match(src, /Choose your package, dates and group size on the JVTO website\. WhatsApp \+62 822 4478 8833 is for questions only\./, `${hub}: bookingSteps[0]`);
  }
}

console.log("whatsapp-booking-boundary.test.mjs: all assertions passed");
