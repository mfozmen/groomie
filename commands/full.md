---
description: "Plan a need you describe — or groom a Jira issue, Confluence page, URL, or file — into a FULL epic / user-story / technical-task breakdown. Usage: /groomie:full <need | source> [<source> …]"
---

Run the **groomie** skill in **full** mode on `$ARGUMENTS`.

Invoke the groomie skill (Skill tool, skill `groomie`) and follow it exactly, applying the
**`--full`** behaviour: epic + user stories + technical tasks, with the deep research needed to
write accurate tasks; each task **blocks** the story it enables. `$ARGUMENTS` may carry a **need** the user describes in plain text (the default starting point — the skill's *Input* section routes by the first argument) or one or
more sources — a Jira issue key, a Jira/Confluence URL, any URL, or a local file — plus free-text
context (the skill's *Input* section); a Jira issue is not required. Resolve the sources (Jira via
the Atlassian MCP when given), save the breakdown to `<ID>/<ID>-groomed.md` (plus the
`<ID>-groomed.json` graph and a standalone interactive `<ID>-groomed.html`, all under a
per-breakdown folder named for the skill-fixed identity — Jira key or title slug) and print the
markdown. Do not write anything back to Jira.

If `$ARGUMENTS` is empty, ask the user to describe the need before doing anything else.
