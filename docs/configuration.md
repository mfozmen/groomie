# Configuration

[← Back to README](../README.md)

**On this page:** [Customize by conversation](#customize-by-conversation) · [Asked once on first use](#asked-once-on-first-use) · [Output language](#output-language) · [Where config lives](#where-config-lives) · [What each setting does](#what-each-setting-does)

## Customize by conversation

Groomie works with zero configuration. To customize it, **just talk to it** — run
**`/groomie:config <what you want>`** and Groomie writes the config for you; you never hand-edit a
file:

```
/groomie:config outputs in Turkish
/groomie:config the panel repo is Frontend
/groomie:config our personas are Marketer and Store Admin
/groomie:config API specs go to Confluence as a separate task
/groomie:config prefer fewer, larger tasks
```

## Asked once on first use

Two things Groomie simply **asks you once** and remembers (in the global config), so you never set them
by hand: on the first groom, whether story titles are the `As a …` sentence or a short feature name;
on the first push, which Jira issue type you file stories as (`Story`, `New Feature`, …).
`/groomie:config` changes either answer later.

## Output language

**Output language** pins the language of the groomed breakdown — **default English**. It's decoupled
from the conversation: Groomie keeps talking to you in your own language and only writes the *output*
in the configured one (the structure — keys, `[Discipline]`, blockers, headings — stays fixed).

## Where config lives

Config lives in two places: a **global** `~/.groomie/config.md` (applies to every project — a natural
home for output language) and a per-project **`groomie.config.md`** at your repo root, layered on top.
Per-project wins for single-value settings (output language, granularity, docs policy, story titles), and for the
list settings (repo→discipline, disciplines, personas, issue types) it overrides only the matching entry — so a
per-project section never erases the rest of your global map. Everything is optional — set nothing and Groomie
behaves exactly as it does by default. The full set of settings (output language, repo→discipline map, disciplines, personas, documentation
policy, granularity, Jira issue types, story title style) is what `/groomie:config` writes for you; the format is documented in
[`docs/groomie.config.example.md`](groomie.config.example.md) if you ever want to hand-edit:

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

## What each setting does

With this, a task whose work lands in a mapped repo gets the right `[Discipline]` from the map instead
of a guess, story roles come from **your** persona vocabulary (for customer-facing epics — internal
tooling uses the team's roles, like on-call engineer), your docs/granularity conventions are
honored, `/groomie:push` files stories under your Jira's issue type, and output is written in your language. A repo you don't list still gets an inferred
discipline — nothing breaks. Without a `## Personas` section, story roles are a name your tickets or already-filed stories
actually use (Groomie checks the project's backlog opportunistically, when its research tools
allow), or the audience's generic role (`user`, or `on-call engineer` / `developer` for internal
tooling) — Groomie never guesses a job title.
