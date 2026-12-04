# Pushing to Jira

[← Back to README](../README.md)

**On this page:** [Push a breakdown](#push-a-breakdown) · [What push never does](#what-push-never-does) · [Project, issue types and titles](#project-issue-types-and-titles) · [The epic description](#the-epic-description)

> [!NOTE]
> `/groomie:push` is Groomie's **one write action** — grooming, revising, reviewing and
> configuring never touch Jira.

## Push a breakdown

When the breakdown is final, push it into Jira:

```
/groomie:push PROJ-123
```

It always shows a **plan preview** (what it will `CREATE` / `UPDATE` / mark `[deleted]`, plus the
links) and **waits for your approval** before writing anything. It's **idempotent**: re-pushing
updates the same issues in place — Groomie remembers what it created (a ledger inside the `.json`),
so it **never makes duplicates**.

## What push never does

- **Never hard-deletes or transitions** an issue: a node you removed from the breakdown gets a soft
  **`[deleted]`** prefix on its Jira title.
- **Never touches** status, assignee, or sprint — only the summary, the description and the
  `Blocks` links Groomie created.
- **Never writes to your source issue**: the idea you groomed from stays exactly as you wrote it.
  Groomie creates its own fresh epic(s) and links each back to the source issue with a "relates to"
  link. (Breakdowns first pushed with the old `source-as-epic` mode keep updating the epic they
  already own.)

## Project, issue types and titles

On the first push Groomie confirms the target project once (your source issue's project is the
default; with no Jira source it simply asks which project to use) and remembers it. It also asks
once which issue type you file stories as (`Story`, `New Feature`, …), offering the project's real
types, and saves the answer — see [Configuration](configuration.md#asked-once-on-first-use).
Changing it later affects only newly created issues.

## The epic description

The pushed epic's description is just its description and business value — the dependencies live in
Jira as the `Blocks` links between the issues, so no diagram is added to the epic (a re-push removes
one an older Groomie version added).
