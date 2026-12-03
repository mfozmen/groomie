# Independent Reviewer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A `groomie-reviewer` agent reviews every fresh groom's (and `/groomie:tasks`') content independently; the groomer triages its evidence-backed findings and fixes the confirmed ones in one pass.

**Architecture:** A new agent prompt file (`agents/groomie-reviewer.md`) holds the reviewer's rules and findings format. `SKILL.md` gains step 7 (dispatch + triage + summary). The review skill gains `--deep`. OpenCode registration is generalised from one hard-coded agent to a list.

**Tech Stack:** Markdown skill/agent files; Node test runner (`npm test` → `opencode/plugin.test.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-03-independent-reviewer-design.md`

## Global Constraints

- Agent name `groomie-reviewer`; categories exactly `wrong | missing | unfounded | dependencies | placement | untestable`; severity `high | low`; a finding without `evidence` is dropped.
- The reviewer never edits files and never touches Jira. It is given the breakdown, the need/primary source, the supporting refs, the mode and the repo roots, and **not** the groomer's research notes.
- Triage outcomes: `fixed` / `rejected` (one-line reason) / `asked` (interactive need groom) or open question otherwise. One fix pass, no second review round.
- Summary line: `Independent review: N findings — A fixed, B rejected, C asked`.
- Skip line: `Independent review: skipped — <reason>`; never blocks the groom.
- No review after `/groomie:revise`.

## Review Focus

1. The groomer running as the `groomie` subagent: step 7 must skip (Claude Code can't nest agents), not fail (Task 2 skip rule + Task 3 agent note).
2. The reviewer returns zero findings: the summary says `0 findings` and nothing is rewritten (Task 2).
3. A finding targets a node key that doesn't exist: rejected as `unknown target`, never applied (Task 2 triage).
4. A user-provided OpenCode `agent["groomie-reviewer"]` must not be overwritten (Task 3 test).
5. A `/groomie:review --deep` on a breakdown whose sources are unreachable: the reviewer reviews against what it can reach and says so; it does not stop (Task 1 rule).

---

### Task 1: Reviewer agent prompt

**Files:** Create `agents/groomie-reviewer.md`

**Interfaces:**
- Produces: the dispatch contract Task 2 fills: `Breakdown: <md path>, <json path>` · `Primary: <need file | source ref>` · `Sources: <refs>` · `Mode: full|stories` · `Repos: <roots>` · optional `Scope: <node keys>` (tasks flow). Its final message is a findings list: one `### F<n>` block per finding, fields `category`, `target`, `severity`, `claim`, `evidence`, `fix`, then the line `Verdict: <one line>`.

- [ ] **Step 1:** Frontmatter `name: groomie-reviewer`, a `description` starting "Independently review ONE Groomie breakdown's content", read-only.
- [ ] **Step 2:** Body: role (skeptical reviewer, trust nothing the breakdown says); inputs (the dispatch contract); what to read first (the guide's story/task rules from the groomie skill's `references/breakdown-guide.md`, the sources, the code); the six categories with one line each from the spec; evidence rule; "content, not shape"; scope rule for `Scope:`; unreachable sources ⇒ review against what is reachable and say so in the verdict (Review Focus 5); never edit, never Jira; the exact output format.
- [ ] **Step 3:** Verify: `npm test` passes (no test reads this file yet); `grep -c "Verdict:" agents/groomie-reviewer.md` ≥ 1.
- [ ] **Step 4:** Commit `feat: groomie-reviewer agent`.

### Task 2: Skill step 7, tasks flow, `--deep` review

**Files:** Modify `skills/groomie/SKILL.md` (after *6. Self-review*; closing block; *Tasks* flow step 7), `skills/review/SKILL.md` (flow + boundaries), `agents/groomie.md` (skip note)

**Interfaces:**
- Consumes: Task 1 dispatch contract and output format.

- [ ] **Step 1:** Add `### 7. Independent review` to SKILL.md: when it runs (fresh groom full/stories; tasks flow with `Scope:` = the added task keys and the stories they block); skip conditions (no agent tool; running as a subagent) ⇒ skip line; dispatch via the agent tool naming `groomie-reviewer` (never a general-purpose agent); triage rules incl. Review Focus 2 and 3; one fix pass (md + json, keys stable, ledger untouched, regenerate html, re-run check-graph + checklist on changed nodes); summary format.
- [ ] **Step 2:** Step 6's "finish with the closing block" ⇒ "go on to step 7, then the closing block"; the closing block carries the summary/skip line.
- [ ] **Step 3:** Tasks flow: run step 7 after its self-verify.
- [ ] **Step 4:** `skills/review/SKILL.md`: `--deep` ⇒ after the checklist pass, run the main skill's step 7 on the breakdown (primary/sources from its JSON `sources[]`); without `--deep` unchanged.
- [ ] **Step 5:** `agents/groomie.md`: inside the agent, step 7 is skipped (`Independent review: skipped — running as a subagent`).
- [ ] **Step 6:** Verify: `npm test` passes; `grep -n "Independent review" skills/groomie/SKILL.md skills/review/SKILL.md agents/groomie.md` shows each.
- [ ] **Step 7:** Commit `feat: independent review step after groom and tasks; review --deep`.

### Task 3: OpenCode registration, commands, README

**Files:** Modify `opencode/plugin.js`, `opencode/plugin.test.mjs`, `commands/{review,tasks,groomie}.md` + `opencode/commands/` copies, `README.md`

**Interfaces:**
- Produces: OpenCode `config.agent["groomie-reviewer"] = { description, mode: "subagent", prompt }`.

- [ ] **Step 1: failing test** in `plugin.test.mjs`: `config.agent["groomie-reviewer"].mode === "subagent"`, its description starts with `"Independently review"`, its prompt matches `/running inside OpenCode/` and does not contain the frontmatter `name: groomie-reviewer`; and the user-provided test sets `agent["groomie-reviewer"] = { description: "custom" }` and asserts it stays `"custom"` (Review Focus 4).
- [ ] **Step 2:** Run `npm test` — Expected: the new assertions FAIL.
- [ ] **Step 3:** `plugin.js`: replace the single `agentFile`/`AGENT_DESCRIPTION` with an `AGENTS` list `{ name, file, description, note }` and a loop with the existing don't-overwrite rule; the reviewer note says to load the groomie skill's `references/breakdown-guide.md` with OpenCode's `read`.
- [ ] **Step 4:** Run `npm test` — Expected: PASS.
- [ ] **Step 5:** Commands: `review` usage gains `[--deep]`; `groomie`/`tasks` mention the independent review in one line; mirror in opencode copies. README: a short "Independent review" paragraph under Usage.
- [ ] **Step 6:** Commit `feat(opencode): register groomie-reviewer; document the independent review`.
