# Need-first grooming Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/groomie <need>` grooms a plain-text need (clarify → research → plan) while `/groomie <source>` keeps today's flow.

**Architecture:** Groomie is a prompt-based skill — the "code" is markdown rules. Routing, the clarify rounds and the need record are rules in `SKILL.md` + `breakdown-guide.md`; command/agent/README text is updated to match. No runtime code changes; the visualizer ignores `sources[]`.

**Tech Stack:** Markdown skill files, Node test runner (`npm test`), `check-graph.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-03-need-first-grooming-design.md`

## Global Constraints

- One command: routing by the **first argument** — a source (Jira key, URL, existing file path) ⇒ source flow unchanged; otherwise the text is the **need**; nothing ⇒ ask the user to describe the need.
- Term is **need** everywhere (never "idea"/"problem statement" for this concept).
- Need record: `<ID>/<ID>-need.md`; `sources[]` entry `{ "ref": "<ID>/<ID>-need.md", "kind": "need", "title": "<derived short title>", "status": "used", "primary": true }`.
- Source kinds become `jira | confluence | web | file | need`.
- Open questions in an interactive need groom only when the user explicitly defers; non-interactive keeps today's open-question behaviour.
- Push, revise, tasks, review behaviour unchanged except reading the need as a source.

## Review Focus

1. `/groomie PROJ-123 also check X` — must stay source flow; trailing text stays research direction (Task 2 routing rule states it verbatim).
2. Need text that *contains* a Jira key or URL mid-sentence (`/groomie stores need the export from PROJ-9`) — first token isn't a source ⇒ need flow, embedded refs treated as supporting sources (Task 2).
3. Re-grooming the same need — reuses the folder via the need file ref, never a duplicate folder (Task 1 reuse rule).
4. `/groomie:revise <ID>` / `:tasks` on a need breakdown — reload `<ID>-need.md` and do not re-ask the clarify questions (Task 2).
5. Need groom in the `groomie` agent — no questions, no deadlock, unknowns → `## Open questions` (Task 3).

---

### Task 1: Guide — `need` source kind, need file, identity

**Files:**
- Modify: `skills/groomie/references/breakdown-guide.md` (*Sources* section ~L480–533; *JSON graph output* `sources[]` rule ~L791)

**Interfaces:**
- Produces: kind `need`; file `<ID>/<ID>-need.md` with sections `## Need` (verbatim user text), `## Clarifications` (Q → A list, both rounds), `## Deferred` (questions the user deferred; omit if none); identity rule "need ⇒ slug of a short title derived from the need".

- [ ] **Step 1:** Add `need` to `kind ∈ …` and describe the need file layout above.
- [ ] **Step 2:** Identity: a need primary ⇒ `<ID>` = slug of a ≤6-word title Groomie derives from the need (existing slug + collision rules); the primary ref is the need file path, so the reuse rule matches on it.
- [ ] **Step 3:** `## Sources` markdown section: list the need as `- Need — <title> (<ID>-need.md) — primary`; it is never omitted for a need primary.
- [ ] **Step 4:** `sources[]` JSON rule: add the need entry shape from Global Constraints; `revise`/`tasks` reload the need file like any source.
- [ ] **Step 5:** Verify: `grep -n "need" skills/groomie/references/breakdown-guide.md` shows the kind, file, identity and JSON lines; `npm test` passes.
- [ ] **Step 6:** Commit `feat(sources): need as a source kind with its own record file`.

### Task 2: Skill flow — routing, clarify, second round, plan without open questions

**Files:**
- Modify: `skills/groomie/SKILL.md` (*Input* L22–40, *Flow* step 1 L75–117, new step between 2 and 3, step 3 hand-off to grooming, *Revise*/*Tasks* source reload lines)
- Modify: `skills/groomie/references/review-checklist.md` (open-questions item)

**Interfaces:**
- Consumes: Task 1 kind/file/identity.
- Produces: step names "Clarify the need" (new step, before research) and "Close the gaps" (after research, before grooming) that Task 3 references.

- [ ] **Step 1:** *Input*: replace the source-only framing with the routing rule (Global Constraints), including Review Focus 1 and 2 verbatim; "If no source is given, ask for one" ⇒ "If nothing is given, ask the user to describe the need."
- [ ] **Step 2:** Step 1 (*Resolve the sources*): need flow writes `<ID>-need.md` (`## Need`) and fixes `<ID>` per Task 1 before research.
- [ ] **Step 3:** New step **Clarify the need** (interactive, need flow only): one batched round of only-the-user-knows questions (who it's for, goal/why, scope boundaries, constraints, priorities); skip what the need, sources or code answer; never ask technical facts. Record answers under `## Clarifications`.
- [ ] **Step 4:** After research: **Close the gaps** — if research contradicts the need/answers or leaves a plan-changing gap, ask once more, batched; record answers; a question goes to `## Open questions` only when the user defers it (also recorded under `## Deferred`).
- [ ] **Step 5:** Revise/tasks: on a need breakdown reload `<ID>-need.md` as the primary source; never re-run Clarify (Review Focus 4).
- [ ] **Step 6:** review-checklist: interactive need breakdown ⇒ every `## Open questions` entry must appear under the need file's `## Deferred`.
- [ ] **Step 7:** Verify: read Input → Flow top to bottom once for the two routes; `npm test` passes; `node skills/groomie/scripts/check-graph.mjs --self-test` prints `OK (self-test)`.
- [ ] **Step 8:** Commit `feat: groom from a described need — clarify, research, then plan`.

### Task 3: Entry points and docs

**Files:**
- Modify: `commands/groomie.md`, `commands/full.md`, `commands/stories.md`, `opencode/commands/{groomie,full,stories}.md`, `opencode/plugin.js` (command descriptions), `agents/groomie.md`, `README.md`, `skills/groomie/references/examples.md`
- Test: `opencode/plugin.test.mjs` (update only if it asserts description text)

**Interfaces:**
- Consumes: Task 2 step names and routing rule.

- [ ] **Step 1:** Command files + opencode copies + `plugin.js`: usage becomes `/groomie <need | source> [<source> …]`; "If no source is present, ask for one" ⇒ ask the user to describe the need; descriptions lead with the need.
- [ ] **Step 2:** `agents/groomie.md`: need flow non-interactive rule — no Clarify / Close-the-gaps questions; unknowns → `## Open questions` (Review Focus 5).
- [ ] **Step 3:** README: lead usage with a need example (`/groomie store managers need campaign results per store`), keep the source examples, one line on routing.
- [ ] **Step 4:** examples.md: one short worked need example — the need, the clarify batch (3 Q/A), the resulting `## Sources` line; synthetic names only.
- [ ] **Step 5:** Verify: `npm test` passes; `grep -rn "ask for one\|If no source" commands opencode agents skills` returns nothing stale.
- [ ] **Step 6:** Commit `docs: need-first usage across commands, agent, README and examples`; close #64 from the PR body.
