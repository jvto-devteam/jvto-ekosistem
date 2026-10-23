/**
 * The vocabulary gate: is every property a JSON-LD node carries defined on one of its types (or an ancestor) by
 * schema.org? The lookup is scripts/data/schema-org-vocab.json, built from a pinned schema.org release by
 * scripts/build-schema-vocab.mjs. Measured on 2026-10-22 it is how Person.review, TouristTrip.isRelatedTo,
 * Organization.recognizedBy and DigitalDocument.sha256 were shown to be outside the vocabulary.
 *
 * Only typed nodes are checked: a nested object without @type has no declared type to check against.
 */
import { readFileSync } from "node:fs";

const VOCAB = JSON.parse(readFileSync(new URL("../data/schema-org-vocab.json", import.meta.url), "utf8"));
const TYPES = VOCAB.types;
const cache = new Map();

// Enumeration-valued properties: the value must be a member of the enumeration, spelled as a schema.org URL. Members are
// those of schema.org 29.2 (the pinned release), MedicalSpecialty. validator.schema.org rejects free text here.
const MEDICAL_SPECIALTY = new Set(
  "Anesthesia Audiology Cardiovascular CommunityHealth Dentistry Dermatologic Dermatology DietNutrition Emergency Endocrine Gastroenterologic Genetic Geriatric Gynecologic Hematologic Infectious LaboratoryScience Midwifery Musculoskeletal Neurologic Nursing Obstetric Oncologic Ophthalmology Optometric Otolaryngologic Pathology Pediatric PharmacySpecialty Physiotherapy PlasticSurgery Podiatric PrimaryCare Psychiatric PublicHealth Pulmonary Radiography Renal RespiratoryTherapy Rheumatologic SpeechPathology Surgical Toxicologic Urologic"
    .split(" ")
    .map((name) => `https://schema.org/${name}`),
);
// Properties whose range is CreativeWork (or a URL): a plain sentence is not a valid value.
const OBJECT_OR_URL_ONLY = new Set(["usageInfo"]);
const validValueType = (property, value) =>
  !OBJECT_OR_URL_ONLY.has(property) || [].concat(value).every((v) => typeof v !== "string" || /^https?:[/][/]/.test(v));
const validEnumValue = (property, value) => property !== "medicalSpecialty" || [].concat(value).every((v) => MEDICAL_SPECIALTY.has(String(v?.["@id"] ?? v).replace("http://", "https://")));

export const vocabVersion = VOCAB.version;
export const knownType = (type) => Object.hasOwn(TYPES, type);

/** Every property valid on `type`: its own plus those of all ancestors. */
export function propertiesOf(type) {
  if (cache.has(type)) return cache.get(type);
  const props = new Set();
  const seen = new Set();
  (function walk(name) {
    if (!TYPES[name] || seen.has(name)) return;
    seen.add(name);
    TYPES[name].props.forEach((p) => props.add(p));
    TYPES[name].parents.forEach(walk);
  })(type);
  cache.set(type, props);
  return props;
}

const typesOf = (node) => [].concat(node?.["@type"] ?? []).filter((t) => typeof t === "string");

/** True when `type` is `ancestor` or descends from it. */
export function isA(type, ancestor) {
  const seen = new Set();
  return (function walk(name) {
    if (name === ancestor) return true;
    if (!TYPES[name] || seen.has(name)) return false;
    seen.add(name);
    return TYPES[name].parents.some(walk);
  })(type);
}

/** One violation per (type-set, property): a property no type of the node defines, or a type schema.org does not have. */
export function checkNodeVocab(node, where = "") {
  const violations = [];
  const types = typesOf(node);
  if (types.length === 0) return violations;
  for (const type of types) if (!knownType(type)) violations.push({ where, kind: "UNKNOWN_TYPE", type, property: null });
  const known = types.filter(knownType);
  if (known.length === 0) return violations;
  // A Role carries the property it qualifies (member -> OrganizationRole.member) as well as its own: schema.org's
  // documented Role pattern, so its properties are not checked against the vocabulary.
  if (known.some((type) => isA(type, "Role"))) return violations;
  for (const property of Object.keys(node)) {
    if (property.startsWith("@")) continue;
    if (!known.some((type) => propertiesOf(type).has(property))) violations.push({ where, kind: "UNKNOWN_PROPERTY", type: known.join("+"), property });
    else if (!validValueType(property, node[property])) violations.push({ where, kind: "INVALID_VALUE_TYPE", type: known.join("+"), property });
    else if (!validEnumValue(property, node[property])) violations.push({ where, kind: "INVALID_ENUM_VALUE", type: known.join("+"), property });
  }
  return violations;
}

/** Walk a whole graph (or any JSON-LD value) and check every typed node inside it. */
export function checkGraphVocab(value, where = "") {
  const violations = [];
  (function walk(item, path) {
    if (Array.isArray(item)) return item.forEach((v, i) => walk(v, `${path}[${i}]`));
    if (!item || typeof item !== "object") return;
    violations.push(...checkNodeVocab(item, path));
    for (const [key, child] of Object.entries(item)) if (!key.startsWith("@")) walk(child, `${path}.${key}`);
  })(value, where);
  return violations;
}
