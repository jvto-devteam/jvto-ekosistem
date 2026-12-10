// One resolver for a page's visible H1, so every *.website-output.json carries `page.h1`.
//
// Sources name their heading in the field their page family uses (a tour hub's
// pageContent.hero.h1 {lead, emphasis}, /policy's heroHeading {prefix, emphasis, suffix}, a guide's
// payload.hero.heading, a market's payload.h1). Before 2026-12-10 jvto-web chose among them per
// template and nothing here could check the result. This module reads the same fields in a fixed
// order and returns the plain-text H1; the renderer emits it and headings-readability.test.mjs
// checks it (present, unique across routes, no banned words). No new hand-typed copy is stored:
// the H1 text still lives only in the field the page already uses (decision web-renders-never-authors).

const text = (v) => (typeof v === "string" ? v.trim() : "");

/** {lead, emphasis} / {prefix, emphasis, suffix} → one string, spacing as the page prints it. */
function joinParts(obj) {
  if (!obj || typeof obj !== "object") return text(obj);
  if ("prefix" in obj || "suffix" in obj) {
    return `${obj.prefix ?? ""}${obj.emphasis ?? ""}${obj.suffix ?? ""}`.replace(/\s+/g, " ").trim();
  }
  return [obj.lead, obj.emphasis].map(text).filter(Boolean).join(" ");
}

/** The plain-text H1 a source renders, or "" when it names none. */
export function resolvePageH1(source) {
  const payload = source?.content?.payload ?? {};
  const pc = payload.pageContent ?? {};
  const candidates = [
    text(pc.hero?.heading),
    joinParts(pc.hero?.h1),
    joinParts(pc.heroHeading),
    text(payload.hero?.heading),
    joinParts(payload.h1),
    text(source?.meta?.title),
  ];
  return candidates.find(Boolean) ?? "";
}
