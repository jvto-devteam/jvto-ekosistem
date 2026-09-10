# AI Request Structuring Playbook

Use this guide to turn a vague coding request into a clear, actionable prompt for AI.

## 1) Problem framing

- Restate your request in one sentence:
  - `Help me solve [specific coding problem] in [repo/file], with a solution that is correct, testable, and maintainable.`
- Define the desired outcome:
  - What should exist at the end? (code, test updates, docs, analysis)
  - What counts as done? (acceptance criteria)

## 2) Scope breakdown

Split the work into sub-problems:
- Understand current behavior
- Design or approach choice
- Implementation
- Validation
- Delivery

State boundaries clearly:
- In scope: what AI should do
- Out of scope: what AI should not touch

## 3) Requirement specification

### Functional requirements
- Exact behavior changes
- Inputs and outputs
- Edge cases and error handling

### Non-functional requirements
- Performance expectations
- Readability and maintainability
- Compatibility constraints
- Security and no-secrets expectations

## 4) Example-driven clarification

Include examples to remove ambiguity:
- Sample input data
- Expected output (exact or near-exact)
- Preferred implementation direction when helpful:
  - minimal diff
  - reuse existing modules
  - avoid new dependencies unless necessary

## 5) Constraints and assumptions

State known constraints:
- Repository and path context
- Branch or ref context
- Allowed tools, commands, and dependencies
- Time/risk constraints

State assumptions:
- What should AI assume if details are missing
- Ask AI to list assumptions and confirm them before coding

## 6) Validation strategy

Define how success is verified:
- Unit/integration tests to run
- Lint/build checks to run
- Acceptance checklist linked to requirements

Require AI to report:
- What was validated
- What was not validated and why

## 7) Reusable request template

Copy and fill this:

- Objective:
- Context (repo/files/current behavior):
- In scope:
- Out of scope:
- Functional requirements:
- Non-functional requirements:
- Input examples:
- Expected output examples:
- Constraints/dependencies:
- Validation required:
- Output format I want from AI (plan first / code patch / summary):

## Short example (well-structured request)

`Please help update /home/runner/work/jvto-ekosistem/jvto-ekosistem/scripts/render-llms-txt.mjs to avoid repeated route lookups.`

- In scope: improve lookup efficiency, keep behavior identical, add/update tests only if needed.
- Out of scope: unrelated refactors and formatting-only edits.
- Functional requirements: preserve output file format and selected/missing route behavior.
- Non-functional requirements: no new dependency, readable code, minimal diff.
- Input example: 5,000 records with repeated route-prefix checks.
- Expected output: same selected/missing routes, faster lookup path.
- Validation required: run existing related tests and report pass/fail.
- Output format: return step-by-step plan first, implement only after confirmation.
