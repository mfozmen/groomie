# Using Groomie

[← Back to README](../README.md)

**On this page:** [Start from a need](#start-from-a-need) · [Start from a source](#start-from-a-source) · [Add tasks to a stories breakdown](#add-tasks-to-a-stories-breakdown) · [Revise a breakdown](#revise-a-breakdown) · [Review a breakdown](#review-a-breakdown) · [What you get](#what-you-get) · [Example output](#example-output)

## Start from a need

Describe what you want in plain text. Groomie asks you a short batch of questions only you can
answer (who it's for, why, where the scope ends), researches the code and any sources you add, asks
once more if research turns up a contradiction or gap, then plans the work — with no open questions
unless you choose to defer one:

```
/groomie store managers need campaign results per store
/groomie:stories store managers need campaign results per store PROJ-9   # plus a supporting ticket
```

The need and your answers are saved next to the breakdown (`<ID>/<ID>-need.md`), so `revise` and
`tasks` keep using them. Before writing stories, Groomie decides each epic's **audience** — the
product's users, or an internal team such as on-call engineers for a monitoring epic — and writes
the stories as behaviours that audience perceives.

## Start from a source

If the first argument is a Jira key, a URL or a file, Groomie recovers the real feature from it:

```
/groomie PROJ-123            # full breakdown (default): epic + stories + tasks
/groomie:full PROJ-123       # same, explicit
/groomie:stories PROJ-123    # quick: epic + user stories only (behavior/scope, no tasks)
```

Pick the mode by **subcommand** (`/groomie:full`, `/groomie:stories`) or just run `/groomie`
for the default full breakdown. Full reads the code to write accurate technical tasks; stories
skips tasks for a faster, behavior-only pass. (The old `--full` / `--stories` flags still work.)

**A Jira issue isn't required, and one source doesn't have to be all.** Groomie grooms from
whatever you hand it — a Jira key, a Jira/Confluence URL, any URL (a PRD, a spec), a local file —
and you can pass **several sources at once**, plus free-text context. The first source is the
primary one; the rest feed research and verification:

```
/groomie https://…/wiki/…/Checkout+Redesign          # groom straight from a Confluence page
/groomie PROJ-123 https://…/prd https://…/spec.pdf   # a ticket plus the docs you have open
/groomie PROJ-123 notes.md "focus on the export path"
```

A no-Jira breakdown is named by a slug of the primary source's title (e.g.
`checkout-redesign/`) — the closing block tells you the id to use with `revise`/`tasks`/`push`.
If a source can't be reached, Groomie says so and asks whether to retry with access or skip it —
a skipped source is listed under `## Sources` and its assumptions land in `## Open questions`,
never silently dropped.

## Add tasks to a stories breakdown

Ran `/groomie:stories` first and now want the tasks that build those exact stories?
**`/groomie:tasks PROJ-123`** is the upgrade: it reads the code, adds `[Discipline]` tasks for the
stories that don't have one yet, wires the blockers, and leaves the epic and stories untouched —
no re-groom, no reshuffle. It tops up only what's missing (idempotent), flips the breakdown
from stories to full, and runs the independent review on the new tasks.

## Revise a breakdown

Not happy with something Groomie produced, or need to add or drop a piece? Revise it in place —
no re-groom, no reshuffle:

```
/groomie:revise PROJ-123 split T3 into two tasks
/groomie:revise PROJ-123 remove S2
/groomie:revise PROJ-123 add a [Frontend] task for the empty-state
/groomie:revise PROJ-123 the epic's business value is wrong — it's X
```

Revise reads your existing `PROJ-123/PROJ-123-groomed.{md,json}` (or the legacy flat
`PROJ-123-groomed.{md,json}`, for breakdowns groomed before the per-breakdown folder), applies just
that change under the same rules (existing `S#`/`T#` keys stay stable, blockers stay consistent),
and re-writes all three files — the markdown, the JSON graph, and the `.html`. Groom the issue
first if you haven't yet.

## Review a breakdown

Every groom ends with two checks:

1. **Self-review (shape).** Groomie re-reads its own output against the grooming contract — the
   story leak scan (no menu placements, no technical field names, no interaction sequences, no
   ticket numbering, no widget names), epic/task/bug shape, sections, and the diagram — and fixes
   what it finds in one bounded pass.
2. **Independent review (content).** A separate `groomie-reviewer` agent — which never sees
   Groomie's research notes — re-reads the sources and the code and looks for what is wrong:
   claims the code contradicts, missing or unfounded work, wrong dependencies or repos, untestable
   criteria, and stories written for the wrong **audience**. Every finding needs evidence; Groomie
   checks each one, fixes the confirmed ones, and shows you what it fixed and what it rejected and
   why.

Run either on a breakdown produced earlier:

```
/groomie:review PROJ-123          # the self-review pass
/groomie:review PROJ-123 --deep   # plus the independent content review
```

It reports what it fixed (or that the breakdown is clean), never pushes to Jira, and warns
you if a previously pushed breakdown now differs from Jira.

## What you get

- **Epic(s)** — the feature, bounded and closeable, with a `Description` + `Business Value`;
  the title **leads with a verb** (`Add` / `Enable` / `Migrate` …) so it reads as the work to
  be done, not a label.
- **User stories** (`S1`, `S2`, …) — user-facing behavior only, written as
  `As a <role>, I want <capability>, so that <benefit>.`, each with **acceptance criteria**
  and **test cases**. (A pure technical migration has no stories — Groomie won't invent them.)
  Stories never carry solution detail — no menu placements, no technical field names, no
  prescribed interaction sequences, no source-ticket numbering, no widget names — and the
  `<role>` belongs to the epic's **audience**: your configured personas for customer-facing
  epics, the team's roles (on-call engineer, developer…) for internal tooling, never an
  invented job title.
- **Technical tasks** (`T1`, `T2`, …) — `[Discipline]`-tagged implementation work with a
  detailed plan, wired to what they **block** / are **blocked by** (Jira link terms).
- **Bugs** — structured `### B#` sections (reproduce steps / expected / actual), filed as epic
  children; whether one blocks a story is left to QA in Jira.
- **Open questions** — anything the ticket leaves ambiguous or contradictory (scope ownership,
  unconfirmed placements, ticket-vs-code mismatches) becomes an explicit question at the end of
  the breakdown for you to resolve before filing — Groomie never papers over a gap with an
  invented requirement. This is also where **verification** lands: a ticket claim the code
  contradicts is listed with both readings, and a load-bearing claim nothing could confirm is
  listed as unconfirmed rather than quietly written in as fact.

The whole breakdown is saved to `<ID>/<ID>-groomed.md` — each groom lands in its own
per-breakdown folder named for its id (the Jira key, or a slug of the primary source's title for a
no-Jira groom), so repeated runs don't pile up loose in one directory — and
printed for you. The markdown ends with a **mermaid diagram** of the blocker graph (renders on GitHub,
VS Code, and other markdown viewers), and — unless your only source was the one Jira issue — a
**`## Sources`** section listing every source used (and any that couldn't be reached). Two more
files are written into the same folder: a
machine-readable **`<ID>-groomed.json`** graph (which also records the resolved sources, so a later
revise still knows them), and a standalone **`<ID>-groomed.html`** — the interactive visualizer (below) with
your breakdown baked in: epics as containers, stories/tasks/bugs nested, blockers as arrows.
**Offline, double-click to open, no server or install.**

![The Groomie visualizer: a purple epic container holding blue tasks, green stories and a red bug, with blocker arrows, and a details panel on the right.](visualizer.png)

<sub>The `<ID>-groomed.html` output on synthetic demo data (Jira-default colours — epic purple, story green, task blue, bug red). Click a node for its acceptance criteria, tasks, or repro; pinch or Ctrl/⌘ + scroll to zoom, drag to pan, and use the toolbar's −/+/100%/Fit.</sub>

## Example output

```markdown
# Epic: Add Dark Mode

**Description:** Let users switch the app between light and dark themes.
**Business Value:** Reduces eye strain and matches OS preference, a top-requested setting.

## Stories

### S1 — As a user, I want to switch between light and dark themes, so that the app matches my preference.

**Acceptance Criteria**
- The theme can be switched from settings.
- The chosen theme persists across sessions.

**Test Cases**
- Toggle to dark → every screen renders in dark theme.
- Reload the app → the last chosen theme is still applied.

**Is blocked by:**
- T1 — Persist the user's theme preference
- T2 — Theme toggle + dark palette

## Tasks

### T1 — [Backend] Persist the user's theme preference
...
**Blocks:**
- S1 — As a user, I want to switch between light and dark themes …

### T2 — [Frontend] Theme toggle + dark palette
...
**Blocks:**
- S1 — As a user, I want to switch between light and dark themes …
```
