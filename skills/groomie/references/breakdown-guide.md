# Breakdown guide

The rules Groomie applies when grooming a feature. This is the reference; keep it
opinionated and update it as the user's preferences become clear.

## The hierarchy

```
Epic  (the feature — usually one)
 ├─ Story S1   — non-technical · QA-tested   "As a <role>, I want …, so that …."
 ├─ Story S2   — non-technical · QA-tested
 ├─ Task T1    — technical · not QA-tested   ──blocks──▶  S1
 ├─ Task T2    — technical · not QA-tested   ──blocks──▶  S1 + S2
 ├─ Task T3    — technical · not QA-tested   ──blocks──▶  S2
 └─ Bug B1     — technical or non-technical · QA-tested   (epic child; QA decides in Jira if it blocks a story)
```

**Stories and tasks are siblings under the epic — a task is never a *subtask* of a
story.** They are distinct issue types linked only by `blocks`: stories are the
non-technical, user-facing behavior; tasks are the technical work that builds them, so
technical tasks block the stories they enable. This split drives QA: **stories are tested
by QA** (their Test Cases are what QA runs), **tasks are not** (they carry `Done when`
instead). One foundational/infrastructure task can block **many** stories (a global
blocker). Bugs are QA-tested whether they are technical or not.

## Epic

- **Usually one epic — it IS the feature.** Most issues are one feature → one epic.
  Produce **multiple epics only when the issue genuinely spans more than one distinct,
  independently bounded feature** (each one closeable on its own). Also add a second
  *Infrastructure* epic only when the feature needs substantial groundwork of its own
  (e.g. standing up a whole new microservice) — never for small setup, which is a task.
  Story/task keys (`S1`/`T1`) are unique across the **whole document** — numbering does not
  restart per epic — so every `Blocks:` / `Is blocked by:` reference is unambiguous.
- **Bounded & closeable.** An epic's scope must be finite — a coherent chunk of work
  that can realistically be completed in a defined timeframe (a few sprints, not
  "forever"). If it can never be marked "done", it's a theme, not an epic — split it.
- **Lead the title with a verb, and make the bounded scope self-evident.** An epic is a
  body of work, not a label — so name it by the work. Start with a verb that says what gets
  delivered (imperative preferred), chosen to fit the epic's nature: a new capability →
  **Add / Support / Enable**, a change to existing behavior → **Change / Migrate**, a removal
  → **Remove**. Write it in **Title Case**, standard rules — lowercase the minor words
  (*a / of / in / and / the / to …*), e.g. "Add Filters to the Saved Search List". Reading the
  title alone should still tell you what is in scope and when it is finished — so keep the
  *qualified* capability, just fronted by the verb:
  - ✅ "Enable Traditional Authentication", "Add SSO Login", "Support Book Discovery Search"
  - ❌ "Traditional Authentication", "Book Discovery System" (bounded, but a label — front it with a verb)
  - ❌ "Authentication", "Books", "User System", "Platform" (bare *and* open-ended — never close)
  - ❌ **Bucket epics — never emit one.** A container that new work keeps arriving into is a theme,
    not an epic: a **category** ("Tech Debt", "Bugs", "Improvements", "Maintenance", "Refactoring"),
    a **team/component** ("Platform", "Backend", "Mobile App", "Design System"), or a **time box**
    ("Q3 Roadmap", "Sprint 42"). If the source issue is one of these, it is not a single feature —
    groom the **real feature(s) inside it**, one epic each and only under the multi-epic rule
    above (each independently bounded and closeable), and raise whatever isn't a bounded feature
    as an open question. Never reproduce the bucket itself as an epic.
- **Body:** two required lines — `**Description:**` (what it implements, one sentence)
  and `**Business Value:**` (why it matters, one sentence) — plus an optional
  `**Design:**` line linking the Figma / mockups **when research surfaces them** (omit the
  line entirely if there are none). Nothing else.
- **No acceptance criteria on the epic** — stories carry the AC.
- No task list or stories inline — those are separate issues under the epic.

## User stories

- **Only when there's a user-facing behavior change.** Stories exist to capture behavior.
  If the feature changes no user-facing behavior — a pure technical migration, refactor, or
  infra work — it has **no stories**: emit the epic + tasks only. **Not every epic has
  stories.** Never fabricate operator / "system" / consumer stories to fill the layer, and
  **omit the `## Stories` section entirely** when there are none. Don't force it.
  - A **technical outcome dressed as a story is not a story.** These are the tell-tale anti-patterns
    — none of them is a story:
    - ❌ "The snapshot is queryable in the primary store" (a data-layer outcome)
    - ❌ "Existing records are backfilled safely in one pass" (an operator/migration step)
    - ❌ "The backfill is verifiable and reversible" (a task's `Done when`, not a user need)
  - If nothing rephrases into a genuine `As a <real user>, I want …, so that ….` behavior, the
    honest answer is **zero stories** — a backfill/migration is epic + `## Tasks` + `## Open
    questions`.
- Vertical, user-visible slices — **non-technical**, describing what the user experiences.
  Each delivers something a user (or operator/admin) can perceive. If a "story" has no
  user-visible outcome, it's probably a task. **QA tests stories** — the Test Cases below
  are the basis QA runs.
- **Decide the epic's audience first.** Before writing an epic's stories, decide **who actually
  uses what this epic delivers** — from the sources and the code, never from habit:
  - **Product users** — a customer-facing website or app: its real users (shoppers, store admins…).
  - **Internal teams** — internal tooling, monitoring, pipelines, developer experience: developers,
    on-call engineers, support, data analysts. A monitoring epic's users are the people who are
    paged and read the dashboards, not the product's customers.
  This is easy to get wrong and changes every story. Say it in one line in the conversation
  (`Audience: E1 → on-call engineers (internal)`). "Our product" in the rules below means **what
  this epic delivers**. **Stories stay behaviours** — the audience only decides *whose* behaviour a
  story describes; an internal role is never a pretext for implementation:
  - ✅ "As an on-call engineer, I am paged only for failures we must fix, so that alerts mean action."
  - ❌ "As a developer, I want logs tagged with environment, service and version …" — that is a task.
- **The persona is never invented — it follows the same traceability rule as everything
  else.** Pick the story's `<role>` **within the epic's audience** by this priority:
  1. **Config `## Personas`** — when the merged config defines the org's persona vocabulary
     (see *Per-project config* below) **and the audience is product users**, use the listed
     persona that best fits the actor. For an internal-team audience skip this tier — the config
     lists the product's personas, not the engineers'.
  2. **A role name the source actually uses** — the ticket, its linked product docs, or the
     **project's existing backlog**: research what `<role>`s already-filed stories in this
     project use (opportunistically, like all research — fan out to subagents when available,
     skip silently when not). A role the org already writes in its own stories is traceable
     vocabulary, not a guess. Once picked, the role is decided for this breakdown — reuse it
     consistently (and on a revise, keep it) rather than re-probing per story or per run.
  3. **Generic `user`** — the honest default when neither exists. A made-up job title
     ("campaign supervisor", "content owner") *looks* more precise than `user`, but if no
     source names it, it is invented vocabulary — worse, not better. When the source genuinely
     distinguishes actors, keep them distinct with generic names ("admin" authors a rule,
     "user" applies it) — never collapse a real actor distinction into one `user`. **For an
     internal-team audience the generic names are the team roles themselves** — `developer`,
     `on-call engineer`, `support agent`, `data analyst` — they are as generic as `user` /
     `admin` are for product users, not invented titles; pick the one whose behaviour the story
     describes.

  At every tier the `<role>` must be an actual user of *our* product. The **end recipient /
  consumer of an outbound artifact is not our user** — never write a story from their point
  of view. Reframe that value from our user's perspective:
  - ❌ "As an email recipient, I want the email delivered as multipart …"
  - ✅ "As a user, I want my email delivered as multipart, so that recipients on any client
    see a readable version."
- **The title IS the story sentence:** `As a <role>, I want <capability>, so that <benefit>.`
  — **comma before *so that*, and a period at the end.** Give each story a Jira-style key
  `S1`, `S2`, … (a local placeholder for the Jira key assigned on filing) and put it in the
  heading. The title alone must convey the work — keep it within Jira's 255-char summary
  limit and readable; tighten the wording rather than let it sprawl. If it won't fit or reads
  as two things at once, the story is too big — split it.
  **Config `## Story titles` = `short`:** the title is instead a **short feature name** — a
  noun phrase naming the capability (e.g. `Passwordless login`), no `As a …`, no trailing
  period, written in the output language — and the full `As a <role>, I want <capability>, so
  that <benefit>.` sentence moves into the body as its own **`**User Story**`** section, right
  after the one-line description and before `**Acceptance Criteria**` (in the JSON: the bare
  sentence is the first line of the story's `description`, a newline, then the description — the
  visualizer renders the same order). `User Story` is a fixed English heading, like
  `Acceptance Criteria`, untranslated under `## Output language`. Every other story
  rule (persona, behavior-only, INVEST, AC, Test Cases) still applies to that sentence. Default
  (absent) is `sentence`. The style is **chosen at groom time and recorded in the breakdown**
  (JSON `storyTitles`); revise, tasks and review follow the breakdown's recorded style — never
  the live config — so one breakdown never mixes styles.
- **Behavior and needs ONLY — never prescribe the solution.** A story says what the user
  needs and how the system should behave from their point of view. It must NOT direct
  engineering or design *how* to build it — no API/tech choices, no UI component names, no
  design directives.
  - ❌ "Build a REST endpoint for registration", "Add a drawer", "Disable the submit
    button", "Use a modal"
  - ✅ "The user can register with email and password", "The user cannot submit until the
    required fields are valid", "The user sees clear feedback when registration fails"
  - The HOW (REST API, drawer, Unity screen, mockups) lives in **tasks**, owned by the
    producing teams.
  - Four leaks slip through even when the ticket itself contains them — grooming means
    **translating** the ticket into behavior, not copying it. In a story's title, description,
    or AC:
    - **NEVER fix a screen or menu location / navigation path.** Where a capability lives
      (`under Settings → Data → Saved Views`, an internal admin path like
      `Internal Tools → Feature Flags → <feature>`) is an information-architecture decision owned by
      design. The story names the capability; if the ticket dictates a placement, treat it
      as unconfirmed design input — carry it as an open question or leave it to the task,
      never bake it into the story.
      - ❌ "I want to create saved views **under Settings → Data → Saved Views**"
      - ✅ "I want to create reusable saved views, so that I can define them once and reuse them"
    - **NEVER let technical field / parameter / API names into a story or its AC**
      (`sort_key`, `max_items`, a raw request-parameter name). Rewrite each as
      the user-level capability it grants.
      - ❌ "Creating a view requires setting `sort_key` (+ asc/desc) and `max_items`"
      - ✅ "The user controls the order of the results and caps how many are shown"
    - **NEVER prescribe the interaction sequence** ("the user selects, in order: X, then Y,
      then Z") — the flow is design's call. State the outcome constraint instead.
      - ❌ "The user selects, in order: a view, a column, a format"
      - ✅ "The content cannot be added until a view, a column, and a format are all chosen"
    - **NEVER reference the source ticket's internal numbering** ("(AC2)", "covers AC3", "per
      requirement 4"). The breakdown is self-contained: once filed in Jira, nobody reading the
      story can see the source ticket's AC list, so the reference is dead weight. Each story's
      own Acceptance Criteria restate what it covers; traceability back to the source lives in
      the epic's link to the groomed issue, not in per-story annotations.
      - ❌ "Adds saved filters to the search bar (AC2)."
      - ✅ "Adds saved filters to the search bar."
  - **Reference existing surfaces by product concept, never by widget type.** Naming the
    surface being extended ("the campaign settings page", "the search filters") is context and
    fine. Naming its *widget* ("the dropdown list", "the modal", "the drawer") is not — even
    when that widget exists today, the behavior must survive a redesign. Phrase the AC so it
    stays true if design swaps the control:
    - ❌ "'Price range' appears in the filter dropdown list"
    - ✅ "'Price range' is offered among the available filters"
  - **Keep the persona consistent across the breakdown.** Switch roles between stories only
    when the actor genuinely differs (e.g. an admin *authors* a rule, a user *applies*
    it) — never drift between synonyms for the same person.
- **Body carries, in order:**
  - a one-line description of the capability (link PRD / business-analysis / background
    docs when they exist);
  - **Acceptance Criteria** — required. Concrete, outcome-level, checklist bullets.
  - **Test Cases** — required. Concrete `input → expected result` scenarios, including the
    key failure cases (invalid input, duplicates, edge conditions).
- **One responsibility per story — follow INVEST.** Each story is Independent, Negotiable,
  Valuable, Estimable, Small, and Testable, and covers **exactly one user capability**. **Split
  whenever each resulting story stays independently valuable and testable** — but don't shatter
  one capability into non-independent slivers. A story needing a dozen tasks is really several
  stories. A story bundles in **two** ways, and both need splitting:
  - **Two actions** — "edit **or** delete", "create **and** manage". Split one per action.
  - **Two surfaces / scopes / entry points** — the tell is `in both … and …`, `across … and …`,
    `for both … and …`. **The verb being singular does not make it one story**: the same
    capability delivered on two separate surfaces is two stories whenever each ships and is
    tested on its own.
    - ❌ "As a user, I want to add dynamic content in both the visual and HTML editors, so
      that …" — one verb, two surfaces.
    - ✅ one story per editor.
    - The exception is real but narrow: if shipping one surface alone would be a broken or
      partial feature you would never release, it is **one** story delivered by two tasks —
      splitting there would produce a story that cannot ship independently.
- Each story states **`Is blocked by:`** the tasks that build it — **one reference per line
  as `- <key> — <title>`** (title-carrying, not the bare key; a per-line list stays
  unambiguous even though the titles contain commas). This is Jira's "is blocked by" link:

  ```
  **Is blocked by:**
  - T1 — Implement the generate-plaintext endpoint
  - T4 — Build the generate UI
  ```

## Technical tasks

- **Technical** implementation work that builds a story — this is where the HOW lives (the
  opposite of stories): tasks name the APIs, tables, screens, and components, with concrete
  steps. A task is **not a subtask of a story** — it's a distinct issue linked to the
  story by `blocks`. Tasks are **not QA-tested** (that's why they carry `Done when`, not
  Test Cases).
- **Title — imperative and one responsibility:** `[Discipline] <imperative action>` — a
  clear, complete instruction starting with a verb, e.g. `[Backend] Implement the JWT
  authentication service`, `[Backend] Create the login API endpoints`, `[Graphic Design]
  Design the login screen mockups`, `[Game Dev] Implement the login UI and session
  management` — **not a terse note.** The `[Discipline]` prefix is **required** (it routes
  the work to the producing team — we don't rely on Jira fields). Infer disciplines per
  project; common ones are Backend, Frontend, Graphic Design, Game Dev. When a
  `groomie.config.md` is present, take the discipline (and the repo→discipline mapping) from it
  instead of inferring — see *Per-project config (`groomie.config.md`)*.
- **One responsibility per task — sized to a real unit of delivery, not sliced per step.** A
  task is one coherent piece of work that one discipline can ship on its own. **Split along
  boundaries that need separate ownership, review, or CI — a different repository or a
  different discipline is always its own task.** But do **not** shatter a single
  responsibility into micro-tasks: the schema, the endpoints that use it, and their tests —
  same repo, same discipline — are **one** Backend task, not three or four. Every task
  carries real PR/CI overhead (pipelines can be long), so each must be worth its own cycle;
  **prefer a few well-scoped tasks over many tiny ones.** Split only when the work crosses a
  repo boundary, a discipline boundary, or bundles two genuinely independent deliverables —
  never just to make tasks smaller. Example: registration is a **Backend** task (schema +
  email-verification + REST endpoints + their tests, one repo) and a **Frontend/Game Dev**
  task (the UI) — plus a **Graphic Design** task only if mockups don't already exist — not
  five micro-tasks.
- **Testing and in-repo documentation belong *inside* the task, not as separate tasks.** The
  engineer writes the tests and updates in-repo docs (README, code comments, in-repo API
  docs) as part of doing the work — record them in **`Done when`** (e.g. "unit tests cover
  the new endpoints", "README updated"), never as a standalone `[QA] Write tests` or
  `[Docs] Update docs` task. **Exception:** documentation that must be produced **outside the
  repo** — e.g. a Confluence page — *especially when a company-wide process requires it* —
  may be its own task, since it's a distinct deliverable in another system. A
  `groomie.config.md` **documentation policy** makes this org-specific and explicit (see
  *Per-project config (`groomie.config.md`)*).
- **Tasks are implementation work only.** Never emit a coordination, sign-off, decision, approval,
  or meeting task (no `T0 — Decision & coordination`), and **never name a person** (no
  `Get sign-off from <name>`). An unresolved decision — which table to use, whose approval is
  needed, which endpoint is correct — is an **open question**, not a task. A task tells one
  discipline what to *build*.
- **Body — detailed, step by step:**
  - **Implementation** — concrete technical steps, detailed enough that the engineer can
    follow them without re-deriving the design.
  - **Done when** — completion criteria (what must be true for the task to be done).
- **Cover every discipline the story needs.** Backend and Frontend tasks are the core —
  produce them wherever the story touches them. Add a **Graphic Design** task (mockups /
  Figma) only when the design does not already exist; if research finds finished designs,
  skip it (reference them instead) rather than re-opening design work. If you can't tell
  whether the design exists, raise it as an open question.
- **Give each task a Jira-style key** `T1`, `T2`, … and state its links **both ways**, in
  Jira's terms, **one reference per line as `- <key> — <title>`** (title-carrying, never a
  bare key):
  - **`Blocks:`** — what it enables: the stories it unblocks (or, in a **story-less epic**,
    the tasks it must precede). A foundational task lists them all.
  - **`Is blocked by:`** — the tasks that must be done first. Omit the field when there are
    none.

  ```
  **Blocks:**
  - S1 — As a user, I want to generate a plaintext version, so that …
  **Is blocked by:**
  - T2 — Implement the HTML→plaintext converter
  ```
- A story is not "doable" until its blocking tasks are done. **Only when the epic has
  stories:** a task that blocks nothing is a smell — a missing story, or out of scope; call
  it out. Foundational / infrastructure tasks are **global blockers** — they block a whole
  set of stories (and often other tasks); mark them clearly.
- Keep each task independently completable and estimable. Split when a task crosses a
  repo/discipline boundary or bundles two genuinely independent deliverables — not merely to
  make it smaller.

## Per-project config (`groomie.config.md`)

A team may hand Groomie its company-wide conventions through an **optional** config. **The primary
way to set it is by conversation — `/groomie:config <what you want>` (see the skill's *Configure by
conversation* section); Groomie writes the file for you, so you never have to hand-edit it.** The file
below is what Groomie writes; you *may* hand-edit it, but you don't have to.

Config lives in **two places, merged so settings accumulate:**

- **Global** — `~/.groomie/config.md` in the user's home directory, applied to **every** project.
- **Per-project** — `groomie.config.md` in the working directory (or the cwd's git repo root),
  layered on top of the global file. The merge is **by kind of setting**, so nothing global is
  silently lost:
  - **Scalar settings** (Output language, Granularity, Documentation policy, Story titles) — the per-project value
    wins when present; otherwise the global value; otherwise the default.
  - **List settings** (Repo → discipline, Disciplines, Personas, Issue types) — the **union** of the global and
    per-project entries; a per-project entry overrides a global entry on the **same key** (e.g. the same repo).
    A per-project `## Repo → discipline` therefore *adds to / overrides* the global map, it does not
    erase it.

The skill reads the **merged** effective config during its capability probe (SKILL.md step 2). **Both
files and every section are entirely optional:** a missing file — or a missing section — changes
nothing; Groomie grooms exactly as the rest of this guide describes. It never adds a hard dependency
and never blocks a groom.

The file is plain markdown; Groomie reads these sections by heading (all optional):

```markdown
# Groomie config

## Output language
- English

## Repo → discipline
- api-service → Backend
- web-frontend → Frontend
- mobile-app → Mobile
- data-pipeline → Data

## Disciplines
- Backend
- Frontend
- Mobile
- Data

## Personas
- Marketer
- Store Admin

## Documentation policy
- API specs are published to Confluence as a separate task.

## Granularity
- Prefer fewer, larger tasks; consolidate same-repo/same-discipline work.

## Issue types
- story → New Feature

## Story titles
- short
```

How each section maps onto the rules above:

- **Output language** — the language of the groomed **output content**: the `.md` prose (epic/story/
  task/bug bodies and descriptions), the node labels in the `.json` and mermaid `## Diagram`, and the
  derived `.html`. **Only human-readable content is translated — the contract skeleton stays fixed:**
  node keys (`E#`/`S#`/`T#`/`B#`), `[Discipline]` prefixes, the Jira link / bug markers
  (`Blocks:` / `Is blocked by:`), the fixed section/field headings (`## Tasks`, `## Open questions`,
  `## Diagram`, `Acceptance Criteria`, `Test Cases`, `Implementation`, `Done when`,
  `Reproduce Steps`, `Expected Behaviour`, `Actual Behaviour`, `Notes`), and the
  `_groomie v… · <mode> breakdown_` stamp are unchanged, so `check-graph.mjs` and the visualizer keep
  working. This is **decoupled from the conversation language** — Groomie talks to the human in
  whatever language they use, but writes the output in this configured language. **Absent ⇒ English.**
- **Repo → discipline** — when research places a task's work in a repo **named in the map**, use the
  mapped discipline for its `[Discipline]` prefix (authoritative — don't re-infer), and keep the
  standing rule that a different repo is its own task. A repo **not in the map** falls back to
  per-project inference (below) — never invent a discipline, never raise an open question just
  because a repo is unmapped.
- **Disciplines** — the vocabulary this org uses for `[Discipline]` prefixes; prefer these names.
  Outside them, infer per project as usual.
- **Personas** — the org's canonical persona vocabulary for story `<role>`s (tier 1 of the
  persona rule in *User stories*): pick the listed persona that best fits the actor — **only for
  epics whose audience is the product's users**; an internal-tooling epic ignores this list.
  Absent, or none fits, fall back to a role name the source actually uses, else the audience's
  generic role (`user`, or `developer` / `on-call engineer` … for an internal audience).
- **Documentation policy** — turns the *out-of-repo docs* exception (see Technical tasks) from a
  maybe into an explicit rule: when the epic produces the artifact the policy names (e.g. API specs)
  and the policy says "separate task", emit that out-of-repo docs task. In-repo docs still stay
  inside their task.
- **Granularity** — biases the task-consolidation judgment (Technical tasks) toward the stated
  preference (e.g. consolidate more aggressively, or split finer).
- **Issue types** — the Jira issue type `/groomie:push` uses per node kind, keyed by kind
  (`epic`, `story`, `task`, `bug`), for instances that rename the standard types (e.g. stories
  filed as `New Feature`). It changes **only** the issue type on push (see *Jira write-back* →
  *Mapping*); the breakdown itself — keys, headings, the `story` kind in the `.json` — stays
  unchanged. A kind not listed keeps its default; an entry for any other kind is ignored.
  Groomie **asks the story type on the first push** and writes this section itself (SKILL.md
  *Push to Jira* step 2) — nobody needs to set it by hand. Changing it later affects only newly
  created issues: an UPDATE never changes an already-pushed issue's type.
- **Story titles** — `sentence` (default) or `short`. `short` makes a story's title a short
  feature name and moves the `As a …` sentence to a `**User Story**` section below the description (see *User stories* →
  the title rule). Since the title is the Jira summary, this is what push files too. Any other
  value is ignored. Groomie **asks this on the first groom** and writes it itself (SKILL.md step 2).

Apply only what a section provides; leave everything else at its default. Partial or unfamiliar
content is ignored, not an error.

## Estimation (experimental, development-only)

Only in `--estimate` mode. Add a Fibonacci point estimate to **each task** (never to
stories or the epic) as an `**Estimate:**` field:

```markdown
### T1 — [Backend] <imperative action>
...
**Blocks:**
- S1 — <story title>
**Estimate:** 5   <!-- Fibonacci: 1, 2, 3, 5, 8, 13, 21 -->
```

Base the number on task complexity + how much code it touches. These are a **rough first
pass** — Groomie cannot judge real effort accurately yet, so they must be **calibrated over
time** against actuals. Treat them as directional. Per-story / per-epic roll-up (summing
task points) is a planned later addition. Do not surface this mode to end users yet.

## Bugs

- Only when the source issue actually reports existing behavior that is broken.
- A missing feature is a story/task, not a bug.
- A bug may be **technical or non-technical** — either way it is **QA-tested** (like a
  story); give **Reproduce Steps**, **Expected Behaviour**, and **Actual Behaviour** (this is the
  bug's QA basis — its equivalent of a story's Test Cases).
- **Give each bug a key `B1`, `B2`, …** (like `S#`/`T#`) and write it as a structured `### B#`
  section (see *Output shape* / the *Bugs* example) — `**Reproduce Steps**` (numbered),
  `**Expected Behaviour**`, `**Actual Behaviour**`, and an optional `**Notes**`.
- **A bug is a child of its epic and carries no story link.** Groomie does **not** assert whether a
  bug blocks a story — that is a **QA decision made later in Jira** (a `Blocks` link): QA may pass a
  story and leave a bug open, or open a bug that blocks a story. So a bug has **no `affects`/edge** in
  the breakdown; it's just a standalone node under the epic.

## Verifying the sources' claims

**The ticket is a claim, not truth.** The issues Groomie exists for are not just vague — they are
often *wrong*: a renamed store, a capability that already ships, a scope boundary the code
contradicts, a cause someone guessed at. Grooming a wrong claim launders it into stories and tasks
that look authoritative. So every load-bearing claim is **checked before it is used** (the flow is
SKILL.md step 3).

**Load-bearing** means the breakdown would change if the claim were false: named systems /
services / repos / tables / endpoints / fields, "X already exists / already works", a stated cause,
a stated scope boundary, a stated dependency or ordering, a description of today's behavior. Trivia
that changes nothing isn't worth verifying.

**Source order** — code (when reachable) → **user-given supporting sources** and linked issues /
PRD / design docs (a PRD the user pasted ranks with the ticket's own linked docs — code stays the
referee) → the issue's comments and changelog (later comments beat a stale description) → web for
external or standards claims. **A source never verifies itself** — the ticket doesn't, a Confluence
page groomed as the primary source doesn't, and neither does another ticket that merely repeats it;
a load-bearing claim needs a source other than the one asserting it. **Exception — a need's
decisions:** what the user decided in the need record (who it is for, the goal, scope boundaries,
constraints, priorities) is authoritative and never verified; only its statements about existing
systems or today's behaviour are claims.

| Verdict | What the breakdown does |
| --- | --- |
| **Confirmed** | Use the claim. |
| **Contradicted** | Groom the **verified reality** — never carry the ticket's wrong claim through — and add an open question naming **both** readings. |
| **Unverifiable** | Never state it as fact in a task, AC, or the epic. Phrase the work so it doesn't depend on the unconfirmed specific, or make it an open question. |

**Premise-breaking contradictions are the one stop-and-ask case, and the bar is narrow:** the
verified reality makes the ticket moot or wrong-headed — the capability already exists as asked, the
named system doesn't exist or was removed, the reported broken behavior isn't broken, or the work is
already delivered elsewhere. Then Groomie stops **before** grooming and asks the user which reading
to groom. A wrong table, endpoint, field name, placement, or ordering is **not** premise-breaking —
groom the verified reading and flag it.

Two limits keep that stop from misfiring, because a false stop costs the user their whole
breakdown while a flag costs one open question:

- **Only a source that *directly evidences* the break may stop a groom.** An **inferred** break
  does not — *nothing found* is not *doesn't exist*, and an unfamiliar name is not a removed one.
  Inference ⇒ groom-and-flag.
- **Where the user can't be asked** (a subagent run, or any non-interactive session), never
  deadlock: groom the verified reading and lead `## Open questions` with the premise contradiction,
  marked premise-level.

**NEVER give verification its own section.** No `## Verification`, no decisions/evidence table, no
narrative that critiques or "refutes" the ticket (see *Output shape*'s closed section set and the
anti-patterns in `examples.md`). Findings land in exactly two places: the **`## Open questions`**
section, and a **one-line conversational summary** outside the document
(`Verification: N claims checked — A confirmed, B contradicted, C unverifiable.`).

## Open questions

Anything ambiguous in the source issue becomes an explicit open question — never a
silently invented requirement. List them at the end so the user can resolve them before
the work is filed. This is also where **verification findings** land — a contradicted claim names
both readings; an unverifiable load-bearing claim names what could not be confirmed:

```markdown
- The ticket says saved views are stored in `search_prefs`, but the views repository writes them
  to `user_views` — which store is authoritative?
- The ticket assumes the export job already retries failed rows; nothing reachable in this session
  confirms it — does it?
```

## Sources

Groomie grooms from **one or more user-given sources** (SKILL.md's *Input*): the first is the
**primary** source (defines the feature, names the breakdown), the rest are supporting evidence.
A Jira issue is one kind of source, not a prerequisite — and the default starting point is a
**need** the user describes in plain text, which then is the primary source.

**The need record.** A need groom writes `<ID>/<ID>-need.md` — the need as a source on disk, so
revise/tasks reload it like any other:

```markdown
# Need: <short title>
Mode: non-interactive   <!-- only when Clarify / Close the gaps were skipped (agent, subagent) -->

## Need
<the user's text, verbatim>

## Clarifications
- <question> → <answer>        <!-- both rounds (SKILL.md: Clarify the need, Close the gaps) -->

## Deferred
- <question the user chose to leave open>   <!-- omit the section when none -->
```

**Kinds and identity.** `kind ∈ jira | confluence | web | file | need`. The breakdown's identity `<ID>` —
folder name, file names, and what `revise`/`tasks`/`push`/`review` resolve by — is decided by the
**primary** source alone: a Jira-issue primary ⇒ its **key** — whether it was given as a bare key
or as a Jira issue URL, the resolved key names the breakdown (a supporting Jira key never does);
a **need** primary ⇒ a slug of a short (≤ 6 words) title Groomie derives from the need — the
`# Need:` title above — by the slug rule that follows;
anything else ⇒ a **slug of the primary source's title** — its document title or first
heading, falling back to the file-name stem or the URL's last path segment when it has neither:
strip markup, lowercase, non-alphanumerics → single hyphens, trim leading/trailing
hyphens, cap at ~40 chars without cutting mid-word (`Checkout Redesign — Phase 2` →
`checkout-redesign-phase-2`).

**Sameness is the primary ref, not the folder name.** Reuse the existing folder whose JSON
`sources[]` has the **same primary ref** — including when the source was retitled and today's slug
differs (don't fork a duplicate; check existing `*/*-groomed.json` files — and any legacy flat
`*-groomed.json` — for a matching primary `sources[]` ref before creating
a new folder; a legacy JSON with no `sources[]` at all matches by its `issueKey` instead —
pre-multi-source breakdowns were always Jira-primary). A **need** primary's ref is its need file,
so the same match applies; a new need whose slug hits an existing need folder is the **same**
breakdown only when that file's `## Need` text says the same thing — otherwise it is a slug
collision (below). Because a retyped need can derive a different title, the need flow first
compares against every `*/*-need.md` one level deep (SKILL.md step 1), not only the slug's folder;
a reused need file keeps its `## Clarifications` and `## Deferred`. The check is **best-effort, like everything else in the skill**: it is the
one-level glob above in the working directory, never a recursive sweep of a large tree — and
when no match turns up, creating a fresh folder is the correct outcome, not a failure.
Conversely, a slug collision with a **different** primary ref is a different
breakdown — never overwrite it: pick a distinct slug (interactive: ask for a name;
non-interactive: extend the slug with a distinguishing word from the ref). Never create a numbered
sibling for the *same* breakdown.

**Statuses.** Each source resolves to one of: `used` (fetched and fed into research), `skipped`
(the user chose to drop it — including after a failed fetch), `unreachable` (fetch failed and the
user was never able to resolve it — the non-interactive path). A `skipped` source needs no open
question (the user decided with full knowledge); an `unreachable` one always gets one.

**Unreachable sources are surfaced, never silently dropped.** The primary source unreachable stops
the run (nothing to groom). Supporting sources that fail to fetch are raised **once, batched** —
every failed source with its reason, one question: grant access and retry, or skip? The user's
"skip" makes them `skipped` — no open question needed. In a
non-interactive session there is no question (the same never-deadlock limit as *Verifying the
sources' claims*): they are recorded `unreachable` and carried as **one consolidated**
`## Open questions` entry. A missing reader (e.g. a Jira source with no Atlassian MCP connected)
is the same situation as a permission error — same handling, and the fix is named to the user.

**The `## Sources` document section** lists every resolved source, one bullet each — title (or the
ref itself) linked to the ref, unreachable/skipped ones marked as such:

```markdown
## Sources

- [PROJ-123 — Bulk export for saved views](https://…/browse/PROJ-123) — primary
- [Checkout Redesign PRD](https://…/wiki/…) 
<!-- a need primary instead: - [Need — Per-store campaign results](per-store-campaign-results-need.md) — primary -->
- https://…/spec.pdf — unreachable (401), assumptions listed under Open questions
```

It sits **after `## Open questions`, before `## Diagram`**, and is **omitted** when the only
source is the primary Jira issue — the document's key already says that (a need primary is
never omitted). The full resolved list
(including that case) always lives in the JSON's `sources[]` (see *JSON graph output*), which is
what `revise`/`tasks` reload — **they preserve and extend `sources[]`**, so a source the user gave
once keeps informing every later run.

## Output shape

```markdown
# Epic: <verb-led bounded scope — e.g. "Add …" / "Enable …" / "Migrate …">

_groomie v<version> · <mode> breakdown_   <!-- version from .claude-plugin/plugin.json or package.json; mode = full|stories|estimate; see SKILL.md step 5 -->

**Description:** <what the feature implements — one sentence>

**Business Value:** <why it matters — one sentence>

**Design:** <Figma / mockup links>   <!-- optional; omit the line if research found none -->

## Stories   <!-- omit this whole section when there's no user-facing behavior change -->

### S1 — As a <role>, I want <capability>, so that <benefit>.
<!-- config `## Story titles` = short: `### S1 — <Short feature name>`, and the
     the description, then a `**User Story**` section holding `As a …, so that ….`, then AC -->

<one-line description; link PRD / background docs if any>

**Acceptance Criteria**
- ...

**Test Cases**
- <input> → <expected result>
- <failure case> → <expected result>

**Is blocked by:**
- T1 — <task title>
- T2 — <task title>

---

### S2 — As a <role>, I want <capability>, so that <benefit>.

...

**Is blocked by:**
- T3 — <task title>

## Tasks

### T1 — [Backend] <imperative action>

**Implementation**
- ...

**Done when**
- ...

**Blocks:**
- S1 — <story title>

---

### T2 — [Frontend] <imperative action>

...

**Blocks:**
- S1 — <story title>

---

### T3 — [Backend] <foundational imperative action>

**Implementation**
- ...

**Done when**
- ...

**Blocks:**
- S1 — <story title>
- S2 — <story title>   <!-- one task can block many stories -->

## Bugs   <!-- omit this section if there are none -->

### B1 — <title>

**Reproduce Steps**
1. <step>
2. <step>

**Expected Behaviour**
<what should happen>

**Actual Behaviour**
<what happens instead>

**Notes**   <!-- optional; omit the whole heading when there's nothing -->
<extra context>

## Open questions

- ...

## Sources   <!-- omit when the only source is the primary Jira issue; see the "Sources" section -->

- ...

## Diagram

(a mermaid flowchart TD block — see the "Diagram (mermaid)" section below; omit if no nodes)
```

The samples in `examples.md` are the source of truth for the shape of each individual
epic / story / task — when they differ from this skeleton, the samples win. This skeleton
only shows how the pieces lay out together in one document.

**Omit every empty section.** Only include a section that has content: no user-facing
behavior change → no `## Stories`; no bugs → no `## Bugs`; no open questions → no
`## Open questions`; sole primary-Jira source → no `## Sources`. Never print an empty heading or a "(none)" placeholder. A pure
technical migration, for example, is often just the epic + `## Tasks` + `## Open questions`.

**Emit these sections and no others.** The allowed set is exactly: the `# Epic:` block (with its
version-stamp line), `## Stories`, `## Tasks`, `## Bugs`, `## Open questions`, `## Sources`,
`## Diagram`. Do
**not** add a `TL;DR` / executive summary / "the work, simplified", a `Locked decisions` /
decisions / evidence / rationale table, a `Verification` / claim-audit section, an
`Epic (context)` preamble, or any narrative that critiques, "refutes", or re-summarizes the
ticket. Research **and verification** shape the *content* of the sections above; neither is ever
a section of its own.

**Mode deltas** (see the skill's Modes section): in `--stories` mode omit the `## Tasks`
section entirely; in `--estimate` mode each task carries an `**Estimate:**` line
(Fibonacci — see Estimation above). The version stamp's `<mode>` word follows the run:
`full`, `stories`, or `estimate`.

## Revising a breakdown

When editing an **already-produced** breakdown (the skill's *Revise* flow) rather than grooming
fresh, the same rules above still apply to every node you touch — plus three invariants that keep the
`.md` and `.json` coherent across an edit:

- **Keys are stable and never reused.** Existing `E#`/`S#`/`T#`/`B#` keys never renumber. A removed
  node's key is **retired** — a later add takes the next free number, not the freed one — so any
  reference the user kept elsewhere stays valid.
- **Edges follow the nodes.** Removing a node drops every edge that touches it (and any dangling
  `Blocks:` / `Is blocked by:` line). Splitting a node re-wires its `blocks` to the right halves.
  The MD's link lines and the JSON's directed edges must state the **same** blocker→blocked pairs,
  deduped.
- **Edit only what the change implies.** Touch the named node(s) plus the unavoidable key/edge
  consequences; leave every other node's wording and keys byte-for-byte unchanged. This preserves the
  consistency guarantee for the parts the user didn't ask to change.

A committed synthetic pair lives at `references/fixtures/revise-e2e.{md,json}` (the revise
end-to-end test's fixed input), and `scripts/check-graph.mjs` asserts these invariants — it also
runs as the skill's post-revise self-check.

## Diagram (mermaid)

End the document with a `## Diagram` section containing **one fenced `mermaid` `flowchart TD`**
that renders the breakdown as a graph. Emit it only when there is at least one node.

- **One `subgraph epicN["Epic: <name>"]` per epic** (the container); the epic's story / task /
  bug nodes nest inside it. Ids `epic1`, `epic2`, … by order.
- **Nodes** use the existing keys: `S1["S1: <summary>"]`, `T1["T1: [Discipline] <summary>"]`.
  Bugs get diagram ids `B1`, `B2`, … by order, and are **standalone nodes** — a bug has no edge.
- **Edges:** blocking is a solid directed edge from blocker to blocked — `T1 --> S1`
  (task→story) and `T2 --> T4` wherever one task must precede another (task→task sequencing,
  in any epic). Bugs have no edges. Emit each edge **once** (the markdown
  stores blocking on both endpoints — dedupe here).
- **Colour by kind** (Jira defaults) with a `classDef` block: story green, task blue, bug red;
  the epic subgraph gets a purple tint via a `style epic1 …` line.
- **Labels carry the node's full title (like the HTML visualizer), not a short gist.** Build each
  label **in this order — the order matters**:
  1. **Take** the node's own title: a story's title (the whole `As a …, I want …, so that ….`
     sentence, or its short feature name under `storyTitles: "short"`), a task's
     imperative title, an epic's name.
  2. **Sanitize** it — *before* inserting any markup — by removing the characters that break a quoted
     `["…"]` label: `"`, `#`, `<`, `>`, `|`, and backticks; replace `&` with `and`; collapse runs of
     whitespace. **Keep** commas, periods, parentheses, brackets `[` `]`, braces `{` `}`, `%`, slashes,
     apostrophes, colons, and hyphens — all safe inside the quoted label.
  3. **Cap** a very long title at ~130 characters: cut at a word boundary and append `…`. This cap is
     **mermaid-only** (it keeps boxes readable); the full text still lives in the node's `.md` body and
     the HTML visualizer, which don't cap. (A long "As a …, so that …." story is the usual case.)
  4. **Wrap** the sanitized, capped text with `<br/>` at word boundaries — **every ~34 characters for
     story / task / bug nodes, and ~80 for the epic subgraph title** (matching the visualizer's
     `wrap(title, 34)` for items and `wrap(epic.title, 80)` for epics). Insert `<br/>` **only here**,
     after sanitizing, so the `<`/`>` you just added aren't stripped.
  5. **Prefix** the front with the `S1: ` / `Epic: ` scaffolding, a task's `[Discipline]` tag, and (in
     `--estimate`) a trailing `(5)`. The prefix rides inline on the first line — the visualizer puts
     the id/discipline on a separate row instead — so a node's first line runs a little past ~34, which
     is expected.
- **Modes:** `--stories` → no task nodes and no `-->` edges (bugs, if any, are still standalone
  nodes); `--estimate` → append the point to the task label after the wrapped title,
  `T1["T1: [Backend] Design and implement user schema<br/>and database tables (5)"]`.

This mirrors the *JSON graph output* example below node-for-node — each label is that node's own title
run through steps 1–5 above (the `S1: ` / `[Discipline]` scaffolding on the front):

```mermaid
flowchart TD
  subgraph epic1["Epic: Enable Traditional Authentication"]
    S1["S1: As a user, I want to create an<br/>account …, so that …."]
    T1["T1: [Backend] Design and implement user schema<br/>and database tables"]
    B1["B1: Verification email not sent"]
  end
  T1 --> S1
  classDef story fill:#dcfce7,stroke:#22c55e,color:#14532d;
  classDef task  fill:#dbeafe,stroke:#3b82f6,color:#1e3a8a;
  classDef bug   fill:#fee2e2,stroke:#ef4444,color:#7f1d1d;
  class S1 story;
  class T1 task;
  class B1 bug;
  style epic1 fill:#f5f3ff,stroke:#8b5cf6,color:#6d28d9;
```

## JSON graph output

Alongside the markdown (in the same per-breakdown `<ID>/` folder), write
`<ID>/<ID>-groomed.json` — the **same graph, machine-readable**
(the visualizer's input). One flat `nodes[]` array (epics are first-class `kind:"epic"` nodes)
plus a directed `edges[]` array. Epics get JSON-only ids `E1`, `E2`, … (the markdown `# Epic:`
heading is unchanged); every non-epic node carries `epicId`. Edges are deduped.

```json
{
  "issueKey": "PROJ-123",
  "mode": "estimate",
  "sources": [
    { "ref": "PROJ-123", "kind": "jira", "title": "Bulk export for saved views",
      "status": "used", "primary": true },
    { "ref": "https://example.atlassian.net/wiki/spaces/PS/pages/1/Checkout+Redesign",
      "kind": "confluence", "title": "Checkout Redesign PRD", "status": "used" },
    { "ref": "https://example.com/spec.pdf", "kind": "web", "status": "unreachable", "note": "401" }
  ],
  "nodes": [
    { "id": "E1", "kind": "epic", "title": "Enable Traditional Authentication",
      "description": "...", "businessValue": "...", "design": null },
    { "id": "S1", "kind": "story", "epicId": "E1",
      "title": "As a user, I want to create an account …, so that ….",
      "description": "Lets new users register with email and password.", "links": [],
      "acceptanceCriteria": ["..."], "testCases": ["..."] },
    { "id": "T1", "kind": "task", "epicId": "E1",
      "title": "Design and implement user schema and database tables",
      "discipline": "Backend", "implementation": ["..."], "doneWhen": ["..."], "estimate": 5 },
    { "id": "B1", "kind": "bug", "epicId": "E1", "title": "Verification email not sent",
      "repro": "...", "expected": "...", "actual": "..." }
  ],
  "edges": [
    { "source": "T1", "target": "S1", "kind": "blocks" }
  ]
}
```

Rules:
- **`storyTitles`** (top-level, optional) records the story title style the breakdown was groomed
  with: `"short"` when the config's `## Story titles` was `short` at groom time; omitted (⇒
  `sentence`) otherwise. Revise, tasks and review read it, not the config. Under `"short"` a story
  node looks like `"title": "Passwordless login"`, `"description": "As a user, I want …, so that
  ….\nLets users sign in without a password."`.
- **`issueKey` holds the breakdown identity `<ID>`** — the Jira key, or the slug for a no-Jira
  groom (see *Sources*). The field name is kept for compatibility: the visualizer shows it as the
  panel title and older tooling reads it.
- **`sources[]`** records every resolved source: `ref` (the key / URL / path as given), `kind`,
  `status`, optional `title`, `primary: true` on the first source, and an optional `note` (e.g. the
  failure reason). A need primary is `{ "ref": "<ID>/<ID>-need.md", "kind": "need", "title":
  "<short title>", "status": "used", "primary": true }`. Data only — like `jira`, it is ignored by `check-graph.mjs` and the visualizer —
  and it is **preserved and extended** by revise/tasks **and by a fresh re-groom of the same
  `<ID>`** (which also carries the `jira` ledger forward unchanged — see SKILL.md step 5), never
  dropped.
- `mode ∈ full | stories | estimate`. Common node fields: `id`, `kind` (`epic|story|task|bug`),
  `title`. Non-epic nodes carry `epicId`.
- **Story:** `description` (the one-liner), `links[]` (PRD / background docs, `[]` if none),
  `acceptanceCriteria[]`, `testCases[]` (the markdown bullets, split).
- **Task:** `discipline` (from the `[Discipline]` prefix), `implementation[]`, `doneWhen[]`,
  and `estimate` **only in `--estimate`**.
- **Bug:** `repro` (the joined reproduction steps), `expected`, `actual`. A bug has **no edge** — it's
  a standalone node under its `epicId` (the optional `Notes` is markdown-only, not a JSON field).
- **Edges** are directed **blocker → blocked**, `kind` is only `blocks`, **deduped**. Derive
  `blocks` edges from **both** a task's `Blocks:` and any `Is blocked by:` (the two directions of
  the same link): task→story wherever a task builds a story, **and task→task wherever one task
  must precede another** (sequencing — in any epic, not only story-less ones). From an
  `Is blocked by:` list the **listed** node is the `source` (blocker) and the owning node is the
  `target`; from a `Blocks:` list the owning node is the `source` — both yield the same
  blocker→blocked edge, so dedup them.
- **Modes:** `--stories` → no `task` nodes and no `blocks` edges; `--estimate` → each task node has
  `estimate`. The `nodes`/`edges` arrays always exist.
- An optional top-level **`jira`** key may be present — the write-back ledger (see *Jira write-back*
  below). It is data only: `check-graph.mjs` and the visualizer read solely `nodes`/`edges` and
  ignore it.

## Jira write-back (`/groomie:push`)

`/groomie:push <ID>` writes a finalized breakdown into Jira via the Atlassian MCP —
**opt-in, idempotent, and only after an approved preview** (see SKILL.md's *Push to Jira* flow). This
section defines the data contract; the flow defines the behavior.

**The source issue is never written to.** Push only CREATEs Groomie's own epic(s) — with the
stories/tasks/bugs as their children — and UPDATEs issues Groomie itself created on a prior push
(plus the one legacy exception below: a ledger from the removed `source-as-epic` mode keeps updating the epic
it already owns, which is the source issue itself).
When the breakdown has a Jira source — the primary one when it is a Jira issue, else the first
`kind:"jira"` entry with `status: "used"` in `sources[]` (the same pick everywhere: this link **and** the push project
default) — each created epic gets a **"relates to"** link to that source
issue (*verify on demo Jira*) — the one trace push leaves on it; with no Jira source the link is
simply omitted. The source issue holds the user's raw idea and its discussion — overwriting it would
destroy the very input Groomie grooms from.

**The ledger.** The JSON gains a top-level `jira` object recording every issue groomie owns for this
breakdown:

```json
"jira": {
  "project": "PROJ",
  "pushed": {
    "E1": { "key": "PROJ-456", "summary": "Enable Traditional Authentication" },
    "S1": { "key": "PROJ-457", "summary": "As a user, I want to create an account …, so that …." },
    "T1": "PROJ-460"
  },
  "tombstoned": []
}
```

(`T1` above shows the legacy bare-string form a pre-drift ledger may still carry — read both;
new writes always use the object form.)

- `pushed` maps a groomie node id → the Jira issue groomie created/owns for it. New writes use the
  object form `{ "key": "PROJ-457", "summary": "<the title as pushed>" }`; a bare string key is the
  legacy form and stays valid (read both). Recording the pushed summary is what lets a later push
  **show drift**: an UPDATE whose recorded summary no longer matches the node's current title is
  rendered old → new in the plan preview, so a re-groom that silently re-used a node id can't
  overwrite a live issue unnoticed. **Entries are never
  removed** — a node later dropped from the breakdown keeps its entry so its now-orphan Jira issue can
  still be found and tombstoned. Each entry is written **immediately** after a successful create, so a
  mid-run failure resumes as an UPDATE, never a duplicate CREATE.
- `tombstoned` is the list of node ids already `[deleted]`-marked; the push flow skips these so it
  never re-prepends the prefix (a local check — no live Jira read needed).
- The epic gets a fresh created key like the stories/tasks — never the source issue's key.
  **Legacy back-compat:** a ledger written while the removed mode existed may carry
  `epicMode: "source-as-epic"` and map the epic
  node to the source issue key itself (the removed mode that updated the source in place). The
  ledger governs: that epic keeps classifying as UPDATE of its recorded key, so a re-push never
  duplicates or strands it — but it is **never tombstoned**: if its node is gone from the
  breakdown, leave the source issue's title untouched and report it for the user to resolve by
  hand. `epicMode` is read-if-present only — never written to a new ledger.
- `project` is the target Jira project — resolved once on the first push (SKILL.md's *Push to Jira*
  step 2: a Jira source's project offered as the default, else asked), recorded, then reused.

**Mapping.** (Names marked *verify on demo Jira* are assumptions to confirm on a real instance — never
against production during development.)

- **Kind → issue type:** the merged config's `## Issue types` entry for the kind, else the default
  `epic`→Epic, `story`→Story, `task`→Task, `bug`→Bug. A story/task/bug is a
  **child of its epic** via the epic-link / parent field (*verify on demo Jira*). A bug is created as
  an epic child only — Groomie never links a bug to a story (that's a QA decision made in Jira later).
- **Edge → link:** `blocks`→Jira **"Blocks"** (*verify on demo Jira*). Skip a link that already exists
  between the two keys.
- **Fields:** **summary** = the node title (a story's full `As a …` sentence, or its short feature
  name under `storyTitles: "short"`; trim to Jira's summary
  limit and carry the overflow into the description). **description** = the node body — a story's
  description + Acceptance Criteria + Test Cases (under `storyTitles: "short"` the JSON
  description's first line becomes the `User Story` section after the rest of the description, as
  in the `.md`), a task's Implementation + Done when, a bug's
  repro/expected/actual. Description format (ADF vs wiki markup) is an MCP detail (*verify on demo
  Jira*).
- **Epic description carries a dependency map.** After the epic's `Description` + `Business Value`
  (+ optional `Design`), append a **`### Dependency map`** section holding the epic's blocker graph
  as **one fenced ```mermaid `flowchart TD`** — built by the **same renderer and the same
  sanitize → cap → wrap → prefix label rules as the `## Diagram`** (see *Diagram (mermaid)*),
  filtered to **that epic's own** nodes and the `blocks` edges among them (task→story and
  task→task). Reuse the existing mermaid generation — do **not** write a second renderer. For a
  single-epic push the `subgraph` wrapper is optional; the nodes, the `-->` edges, and the `classDef`
  colour block are enough. **Omit the whole `### Dependency map` section only when the epic has no
  nodes at all** (mirrors the `## Diagram` omit rule); a stories-only epic with no tasks yet still
  lists its story nodes (no edges). It renders as a diagram where the Jira instance supports mermaid
  and as a readable code block otherwise (*verify on demo Jira* — a rendering assumption, like the
  ADF-vs-wiki one above). The map is part of the **Groomie-owned epic description**, so the *Upsert
  scope* rule already refreshes it on **every** re-push — no marker block, no separate write.

**Upsert scope.** An UPDATE overwrites **only** the groomie-owned fields — **summary, description, and
the blocks links groomie created** — and **never** touches status, assignee, sprint, priority,
comments, or any other field, so a re-push refreshes content without destroying workflow state.

**Removed nodes (`[deleted]`).** A `pushed` entry whose node id is no longer in the current breakdown
is an orphan. Groomie **does not delete or transition it** — it prepends `[deleted] ` to the issue's
summary (once — the node id is added to `jira.tombstoned` and skipped on later pushes by that local
check, no live read) as a reversible tombstone, and keeps the ledger entry. The `[deleted] ` prefix is
a **fixed English marker**, independent of `## Output language`.
