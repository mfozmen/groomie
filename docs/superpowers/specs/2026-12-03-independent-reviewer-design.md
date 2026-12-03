# Independent reviewer — design

## Intent

Groomie's step 6 self-review is run by the model that wrote the plan, and it checks shape only
(leak scan, titles, sections, diagram). `/groomie:review` explicitly never re-verifies a claim. So
nothing checks the plan's *content* with fresh eyes. The user wants an independent reviewer —
a separate agent that doesn't trust the groomer — to check that what was opened is right.

## Goals

- After a fresh groom (full and stories) and after `/groomie:tasks`, an **independent reviewer
  agent** reviews the breakdown's content against the need/ticket, the sources and the code.
- The groomer **verifies every finding against its evidence**, applies the confirmed ones in one
  pass, rejects the rest with a reason, and shows the user a one-block summary.

## Non-goals

- No review after `/groomie:revise` (targeted edits).
- The reviewer never edits files and never touches Jira.
- No second review round.

## Approaches

1. **Dedicated `groomie-reviewer` agent** (`agents/groomie-reviewer.md`, registered for Claude Code
   and OpenCode). *Picked by the user.* It is the most independent, keeps its rules in one file,
   and can be reused.
2. Prompt template dispatched to a general-purpose agent. Rejected: Groomie's own rules forbid
   handing its work to general-purpose agents, and the reviewer couldn't be reused.
3. The same model re-reading the plan "as a reviewer". Rejected: not independent.

## Design

1. **New step 7: Independent review** (after the step 6 self-review, before the closing block),
   in the fresh groom and in `/groomie:tasks`.
2. **Dispatch** the `groomie-reviewer` agent with: the breakdown paths (`.md` + `.json`), the
   primary source / need file, the supporting source refs, the mode, and the repo roots research
   used. **Not** the groomer's research notes or verification ledger — the reviewer re-reads
   everything itself.
3. **What the reviewer checks** (content, not shape — step 6 owns shape):
   - **Wrong:** a claim in a story, task or epic that the code or a source contradicts (a missing
     service, table, file or endpoint; a behaviour that already exists or works differently).
   - **Missing:** a requirement in the need/ticket/sources with no story or task covering it; for
     full mode, a story with no task that builds it where one is needed.
   - **Unfounded:** a story or task that nothing in the sources asks for.
   - **Dependencies:** a wrong or missing `blocks` edge or sequencing.
   - **Placement:** a task in the wrong repo or discipline.
   - **Untestable:** an AC or Done-when that can't be checked.
   - **Audience:** the reviewer derives, on its own, **who actually uses what this epic delivers**
     — external product users (a website's customers) or internal teams (developers, on-call,
     support, data — e.g. a monitoring epic) — and flags stories whose role is the wrong
     audience. A whole epic written for the wrong audience is `high`; the fix rewrites the roles
     (and the stories' framing) for the right one. Added by the user: this distinction is easy to
     get wrong and matters. **Stories stay behaviours** (the user: "we focus on behaviours in
     Groomie"): the audience only decides *whose* behaviour a story describes. An internal
     audience never turns a story into implementation — "as an on-call engineer, I am paged only
     for real failures" is a story; "tag logs with env/service/version" is a task. A story
     whose internal role is a pretext for implementation is an `audience` finding too.
4. **Findings format** (returned as the agent's final message, one per finding):
   `id`, `category` (one of the six above), `target` (node key or `epic`), `claim` (what is
   wrong), `evidence` (file:line, a source quote, or a ref — **required**; a finding without
   evidence is dropped), `fix` (the smallest change), `severity` (`high` | `low`). The reviewer
   ends with a one-line verdict.
5. **Groomer triage** (the user's choice A): check each finding's evidence itself — **confirmed** ⇒
   apply; **wrong** ⇒ reject with a one-line reason; **needs the user** (a scope or priority call)
   ⇒ in an interactive need groom ask it in one batch, otherwise an open question. Apply all
   confirmed fixes in **one pass** (md + json together, keys stable, ledger untouched), regenerate
   the `.html`, re-run check-graph and the step 6 checklist on the changed nodes only.
6. **Summary shown to the user** (conversation, not a document section):
   `Independent review: N findings — A fixed, B rejected, C asked` followed by one line per
   finding: `fixed T3 — …` / `rejected S2 — <reason>` / `asked …`.
7. **Unavailable reviewer:** no agent/subagent tool, or already running as a subagent (Claude Code
   can't nest agents) ⇒ skip step 7 and say `Independent review: skipped — <reason>` in the
   closing block. Never block the groom.
8. **`/groomie:review <ID> --deep`** dispatches the same reviewer on an existing breakdown and runs
   the same triage, so earlier breakdowns can get a content review too.

9. **Groom-time audience analysis** (the groomer, before writing stories): decide each epic's
   audience the same way and say it in one line in the conversation. The persona priority then
   applies **within that audience**: config `## Personas` only when the audience is the product's
   users; for internal tooling, roles come from the sources (e.g. "on-call engineer",
   "developer"), else a generic internal role. "Our product" in the persona rule means *what this
   epic delivers*. Stories still describe behaviour that audience perceives, never how it is
   built.

## Touches

`agents/groomie-reviewer.md` (new); `references/breakdown-guide.md` + `review-checklist.md` (audience analysis, persona rule); `skills/groomie/SKILL.md` (step 7, tasks flow, closing
block); `skills/review/SKILL.md` (`--deep`); `opencode/plugin.js` + `plugin.test.mjs` (register the
second agent); `agents/groomie.md` (note: step 7 is skipped inside the agent); commands
`groomie`/`full`/`stories`/`tasks`/`review` + opencode copies (one line each); README.

## Left to the builder

The reviewer prompt's exact wording, the finding text layout, and how the tasks flow scopes the
review to the newly added tasks.
