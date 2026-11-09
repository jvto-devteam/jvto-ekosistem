/**
 * The "who does what, on which route" table on /why-jvto/our-team (S-CREW, 2026-11-09).
 *
 * Generated from each published crew member's operational profile in people.json (assignmentModel, destinationCoverage,
 * kta, training), which scripts/derive-crew-operational-profile.mjs derives from the review corpus and the contracts.
 * Nothing in a row is typed on the page: a profile field that is empty is simply left out of its cell (G3).
 */
export const CREW_OPERATIONS_TOKEN = "{CREW_OPERATIONS_TABLE}";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function trainingLabel(t) {
  const d = String(t.startDate ?? "");
  const when = d ? `${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : "";
  return [t.provider ? `${t.provider} SAR and PPGD training` : t.name, t.location, when].filter(Boolean).join(", ");
}

function row(member) {
  const role = member.assignmentModel?.personRole ?? "";
  const coverage = (member.destinationCoverage ?? []).map((d) => `${d.destination} (${d.reviewCount})`).join(", ");
  const licence = [member.kta?.id, ...(member.training ?? []).map(trainingLabel)].filter(Boolean).join("; ");
  return `| [${member.name}](/why-jvto/our-team/${member.code}) | ${role} | ${coverage} | ${licence} |`;
}

export function buildCrewOperationsTable(roster) {
  for (const m of roster) {
    if (!m.assignmentModel?.personRole) throw new Error(`crew operations: ${m.code} has no assignmentModel.personRole`);
    if (!m.destinationCoverage?.length) throw new Error(`crew operations: ${m.code} has no destinationCoverage`);
  }
  const order = (m) => (m.role === "guide" ? 0 : 1);
  const rows = [...roster].sort((a, b) => order(a) - order(b)).map(row);
  return ["| Crew | Role on a trip | Destinations guests name them at (reviews) | Licence and training |", "|---|---|---|---|", ...rows].join("\n");
}

/** Replaces CREW_OPERATIONS_TOKEN in the page's markdown blocks. Pages without the token are returned untouched. */
export function resolveCrewOperations(source, roster) {
  const sections = source.content?.payload?.sections;
  if (!Array.isArray(sections) || !JSON.stringify(sections).includes(CREW_OPERATIONS_TOKEN)) return source;
  const table = buildCrewOperationsTable(roster);
  const swap = (value) => (typeof value === "string" ? value.replaceAll(CREW_OPERATIONS_TOKEN, table) : value);
  const resolved = sections.map((section) => ({
    ...section,
    blocks: (section.blocks ?? []).map((block) => (block.body_md === undefined ? block : { ...block, body_md: swap(block.body_md) })),
  }));
  return { ...source, content: { ...source.content, payload: { ...source.content.payload, sections: resolved } } };
}
