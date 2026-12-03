# Need-first grooming — design (issue #64)

## Intent

Work usually starts from a **need**, not a ticket. Today `/groomie` requires an existing source
(Jira issue, Confluence page, URL, file) and treats free text only as research direction, so the
user has to write a ticket just to have something to groom. A need becomes the default starting
point: the user describes it, Groomie clarifies, researches, and plans the work.

## Goals

- `/groomie <need>` (and `:full` / `:stories`) grooms a need described in plain text — no ticket.
- Flow: **clarify with the user → research → plan.** The plan should carry **no open questions**
  when the session can ask.
- Grooming from a ticket/page/URL/file keeps working exactly as today.

## Non-goals

- No new command for the source flow; no change to revise / tasks / review / push behaviour
  beyond reading the need as a source.
- Groomie does not create a "need" ticket in Jira.

## Approaches

- **A — separate command** (`/groomie:ticket <source>` for today's flow). Explicit, but multiplies
  commands with `:full` / `:stories` and forces a decision for the habitual `/groomie PROJ-123`.
- **B — one command, automatic routing.** *Picked by the user.* No new commands, nothing breaks;
  the trade-off is that the routing is implicit.

## Design

1. **Routing (by the first argument).** First argument is a source (Jira key, URL, existing file
   path) ⇒ **source flow**, exactly as today (trailing text stays research direction). Otherwise
   the free text is the **need** ⇒ **need flow**; any sources after it are supporting evidence.
   Nothing given ⇒ ask the user to describe the need.
2. **Clarify (interactive).** Before research, ask the user only what only they can answer —
   who it is for, the goal / why, scope boundaries, constraints, priorities — in one short batch,
   skipping anything the need, the given sources or the code already answer. Technical facts are
   left to research, not asked.
3. **Research** — the existing step 3 loop, unchanged, over the code and the given sources.
4. **Second round (only if needed).** If research contradicts the need/answers or leaves a gap
   that changes the plan, ask once more, batched, before grooming. An open question stays in the
   plan only when the user explicitly defers it ("decide later").
5. **Plan** — groom as today (epic → stories → tasks, all existing rules).
6. **Record the need.** Save the need text plus the clarifying Q&A to `<ID>/<ID>-need.md` and list
   it in JSON `sources[]` as `kind: "need"`, `primary: true`; revise / tasks reload it like any
   source.
7. **Identity.** `<ID>` = slug of a short title Groomie derives from the need (existing slug and
   collision rules); the primary ref is the need file, so a re-groom of the same need reuses it.
8. **Non-interactive** (the `groomie` agent, subagents): no questions — groom from the need and
   sources, unknowns become `## Open questions` (today's behaviour).
9. **Push** — unchanged: no Jira source ⇒ asks for the project; no "relates to" link.

## Touches

`skills/groomie/SKILL.md` (Input, Flow step 1 + new clarify/second-round steps, identity),
`references/breakdown-guide.md` (Sources: `need` kind, need file, slug), `review-checklist.md`
(open questions rule), `commands/{groomie,full,stories}.md` + `opencode/` copies + `plugin.js`
descriptions, `agents/groomie.md` (non-interactive rule), README, one example in `examples.md`.

## Left to the builder

Exact wording of the clarifying prompts, the need-file layout, and the title-slug heuristic.
