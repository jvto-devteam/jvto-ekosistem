import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collectFaqItems, normalizeFaqForOutput } from "../lib/faq-items.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const Q1 = "Is my tour really private?";
const A1 = "We do not mix your booking with other guests or sell “seat in coach” options.";
const Q2 = "What is included in the price?";
const A2 = "Each tour page shows a clear list of Inclusions and Exclusions.";

const contentWithFaqList = {
  format: "json",
  payload: {
    sections: [
      {
        id: "tours-booking-basics",
        blocks: [
          { type: "grid", role: "faq-list", items: [{ question: Q1, answer: A1 }, { question: Q2, answer: A2 }] },
          { type: "grid", role: "cards", items: [{ question: "not a faq", answer: "ignored" }] },
        ],
      },
    ],
  },
};

// A faq object that only carries its key takes the questions from content.
{
  const out = normalizeFaqForOutput({ key: "travel-guide-faq-page" }, contentWithFaqList);
  assert.equal(out.key, "travel-guide-faq-page");
  assert.deepEqual(out.payload.items, [
    { question: Q1, answer: A1 },
    { question: Q2, answer: A2 },
  ]);
}

// Only blocks with role "faq-list" count; other grids in content are ignored.
{
  const items = collectFaqItems({ payload: contentWithFaqList.payload });
  assert.equal(items.length, 2);
  assert.ok(!items.some((item) => item.answer === "ignored"));
}

// A faq object with questions of its own wins; content is not merged in.
{
  const own = { key: "k", payload: { items: [{ question: Q2, answer: A2 }] } };
  const out = normalizeFaqForOutput(own, contentWithFaqList);
  assert.deepEqual(out.payload.items, [{ question: Q2, answer: A2 }]);
}

// No faq object means no FAQ output, even when content has faq-list blocks.
{
  assert.equal(normalizeFaqForOutput(undefined, contentWithFaqList), null);
  assert.equal(normalizeFaqForOutput(null, contentWithFaqList), null);
}

// A faq object with nothing to take from content stays null.
{
  assert.equal(normalizeFaqForOutput({ key: "k" }, { payload: { sections: [{ blocks: [] }] } }), null);
  assert.equal(normalizeFaqForOutput({ key: "k" }, undefined), null);
}

// Items without a question or an answer are dropped.
{
  const items = collectFaqItems({ payload: { items: [{ question: Q1 }, { answer: A1 }, { question: Q2, answer: A2 }] } });
  assert.deepEqual(items, [{ question: Q2, answer: A2 }]);
}

// Production source: the FAQ page keeps one copy of its 20 Q&A, in content.
{
  const source = JSON.parse(
    await readFile(path.join(ROOT, "1-knowledge-and-evidence-core/travel-guide/faq.source.json"), "utf8")
  );
  assert.equal(source.faq.key, "travel-guide-faq-page");
  assert.equal(source.faq.payload, undefined, "faq.payload must not duplicate content.payload");
  const out = normalizeFaqForOutput(source.faq, source.content);
  assert.equal(out.payload.items.length, 20);
  assert.equal(new Set(out.payload.items.map((item) => item.question)).size, 20);
}

console.log("faq-items.test.mjs: all assertions passed");
