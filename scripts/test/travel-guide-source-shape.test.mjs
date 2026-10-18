import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// One shape for every /travel-guide source: content.payload.sections is the page body.
// A page that keeps its text in a single payload.body_md string is the old markdown shape;
// the template reads one path only, so the shape is held here, not in the template.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dir = path.join(root, "1-knowledge-and-evidence-core/travel-guide");
const files = readdirSync(dir).filter((name) => name.endsWith(".source.json")).sort();

assert.equal(files.length, 12, "the family has the hub and 11 guides");

export function shapeProblems(source) {
  const problems = [];
  const payload = source?.content?.payload;
  if (!payload || typeof payload !== "object") return ["content.payload is missing"];
  if ("body_md" in payload) problems.push("payload.body_md is the old markdown shape; use sections");
  const sections = payload.sections;
  if (!Array.isArray(sections) || sections.length === 0) {
    problems.push("payload.sections is missing or empty");
    return problems;
  }
  const seen = new Set();
  sections.forEach((section, index) => {
    const label = `sections[${index}]`;
    if (typeof section?.id !== "string" || !/^[a-z0-9_-]+$/.test(section.id)) problems.push(`${label}.id is not a slug`);
    else if (seen.has(section.id)) problems.push(`${label}.id "${section.id}" is used twice`);
    else seen.add(section.id);
    if (section?.title !== undefined && !(typeof section.title === "string" && section.title.trim())) problems.push(`${label}.title is present but empty`);
    const hasText = typeof section?.body_md === "string" && section.body_md.trim().length > 0;
    const hasBlocks = Array.isArray(section?.blocks) && section.blocks.length > 0;
    const hasItems = Array.isArray(section?.items) && section.items.length > 0;
    if (!hasText && !hasBlocks && !hasItems) problems.push(`${label} has no body_md, blocks or items`);
  });
  return problems;
}

for (const name of files) {
  const source = JSON.parse(readFileSync(path.join(dir, name), "utf8"));
  assert.deepEqual(shapeProblems(source), [], `${name}: ${shapeProblems(source).join("; ")}`);
}

// The check itself must fail on a defective source, otherwise a green run proves nothing.
assert.ok(shapeProblems({ content: { payload: { body_md: "x" } } }).length >= 1, "old markdown shape is flagged");
assert.ok(shapeProblems({ content: { payload: { sections: [{ id: "a", title: "A", body_md: "x" }, { id: "a", title: "B", body_md: "y" }] } } }).length >= 1, "duplicate id is flagged");
assert.ok(shapeProblems({ content: { payload: { sections: [{ id: "a", title: " ", body_md: "x" }] } } }).length >= 1, "empty title is flagged");
assert.ok(shapeProblems({ content: { payload: { sections: [{ id: "a", title: "A" }] } } }).length >= 1, "section with no content is flagged");
assert.deepEqual(shapeProblems({ content: { payload: { sections: [{ id: "lead", body_md: "x" }, { id: "b", title: "B", body_md: "y" }] } } }), []);

console.log("travel-guide-source-shape.test.mjs: all assertions passed");
