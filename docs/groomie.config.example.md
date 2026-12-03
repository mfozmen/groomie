# Groomie config

<!--
  You normally never touch this file by hand — run `/groomie:config <what you want>` and Groomie
  writes it for you (e.g. `/groomie:config outputs in Turkish`). This copy just shows the format.
  Config lives in two places, layered so nothing is lost: a GLOBAL `~/.groomie/config.md` (all
  projects) and a per-project `groomie.config.md` at your repo root on top. Per-project wins for
  single-value settings (output language, granularity, docs policy, story titles); for list settings (repo→discipline,
  disciplines, personas, issue types) it overrides only the matching entry, keeping the rest of the global list. Everything is
  OPTIONAL — delete any section (or the whole file) and Groomie keeps its default behavior. All names
  below are placeholders — replace them with your own.
-->

## Output language
<!-- The language of the groomed OUTPUT (the breakdown content). Groomie still talks to you in your
     own language; only the output files use this. Optional — defaults to English. -->
- English

## Repo → discipline
<!-- When a task's work lands in one of these repos, Groomie tags it with the mapped
     [Discipline] (instead of guessing) and treats a different repo as its own task.
     A repo you don't list still gets an inferred discipline — it never blocks. -->
- api-service → Backend
- web-frontend → Frontend
- mobile-app → Mobile
- data-pipeline → Data

## Disciplines
<!-- The [Discipline] vocabulary your team uses, so prefixes match your language. -->
- Backend
- Frontend
- Mobile
- Data

## Personas
<!-- The persona vocabulary for story roles ("As a <persona>, I want …"). Groomie picks the
     best fit per actor. Without this section it uses a role name the ticket, its docs, or the
     project's already-filed stories actually use, or the generic "user" — it never invents a
     job title. -->
- Marketer
- Store Admin

## Documentation policy
<!-- Out-of-repo docs that should become their own task (the out-of-repo-docs exception).
     In-repo docs still stay inside the task that produces the code. -->
- API specs are published to Confluence as a separate task.

## Granularity
<!-- How aggressively to consolidate small, same-repo/same-discipline work. -->
- Prefer fewer, larger tasks; consolidate same-repo/same-discipline work.

## Issue types
<!-- The Jira issue type /groomie:push creates per kind (epic, story, task, bug), when your Jira
     renames the standard ones. Unlisted kinds keep the default (Epic/Story/Task/Bug). -->
- story → New Feature

## Story titles
<!-- `sentence` (default): a story's title is "As a <role>, I want …, so that …".
     `short`: the title is a short feature name and that sentence moves to the description. -->
- short
