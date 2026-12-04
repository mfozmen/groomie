# Groomie

[![npm version](https://img.shields.io/npm/v/groomie?logo=npm&label=npm)](https://www.npmjs.com/package/groomie)
[![npm downloads](https://img.shields.io/npm/dm/groomie?logo=npm&label=downloads)](https://www.npmjs.com/package/groomie)
[![license](https://img.shields.io/npm/l/groomie)](https://github.com/mfozmen/groomie/blob/main/LICENSE)

<!-- SonarCloud metrics below cover the companion `visualizer/` app; the OpenCode plugin and its scripts are tested separately with Node's test runner. -->
[![Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=mfozmen_groomie&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=mfozmen_groomie)
[![Maintainability](https://sonarcloud.io/api/project_badges/measure?project=mfozmen_groomie&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=mfozmen_groomie)
[![Security](https://sonarcloud.io/api/project_badges/measure?project=mfozmen_groomie&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=mfozmen_groomie)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=mfozmen_groomie&metric=coverage)](https://sonarcloud.io/summary/new_code?id=mfozmen_groomie)

**Describe what you need — or point at a messy ticket — and get a clean, sprint-ready backlog
breakdown: epic → user stories → technical tasks.**

[Quick start](#quick-start) · [Commands](#commands) · [How it works](#how-it-works) · [Documentation](#documentation) · [Why Groomie](https://github.com/mfozmen/groomie/blob/main/docs/why.md)

![The Groomie visualizer: a purple epic container holding blue tasks, green stories and a red bug, with blocker arrows, and a details panel on the right.](https://raw.githubusercontent.com/mfozmen/groomie/main/docs/visualizer.png)

## What it does

Groomie is a [Claude Code](https://docs.claude.com/en/docs/claude-code) and
[OpenCode](https://opencode.ai) plugin.

- **Starts where you are.** Tell it the **need** in plain words, and it asks what only you can
  answer. Or point it at a vague Jira issue, Confluence page, PRD or file, and it recovers the real
  feature underneath.
- **Plans the work.** It researches the code and your sources. It hands back a bounded epic, user
  stories with acceptance criteria and test cases, and `[Discipline]` tasks wired with
  `blocks`. You get it as markdown, a JSON graph and an offline interactive `.html` map.
- **Checks itself twice.** A self-review checks the shape. Then an independent reviewer agent,
  which doesn't trust the planner, checks the content against the code and the sources, including
  whether the stories are written for the right audience.

> [!NOTE]
> Groomie is **read-only against Jira by default**. Grooming, revising, reviewing and configuring
> never create or edit issues. The **one exception is the opt-in
> [`/groomie:push`](https://github.com/mfozmen/groomie/blob/main/docs/jira-push.md)**, which files the finished breakdown into Jira, and only
> after you approve a plan preview.

## Quick start

**Claude Code**: install from the plugin marketplace:

```
/plugin marketplace add mfozmen/groomie
/plugin install groomie
```

(Or from the devkit marketplace: `/plugin marketplace add mfozmen/devkit` then
`/plugin install groomie@devkit`. Restart Claude Code if the commands don't appear.)

**OpenCode 1.x**: install the [`groomie`](https://www.npmjs.com/package/groomie) npm package with
the plugin manager, then restart OpenCode:

```
opencode plugin groomie
```

<details>
<summary>Use a local clone with OpenCode instead</summary>

Add the plugin file to `opencode.json` (or `opencode.jsonc`); use an absolute path if the clone
lives outside the project:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": ["./vendor/groomie/opencode/plugin.js"]
}
```

OpenCode 2.x uses a different plugin API; this package does not load there yet.
</details>

**Then groom something:**

```
/groomie store managers need campaign results per store   # start from a need
/groomie PROJ-123                                          # or from a Jira issue, URL or file
/groomie:push PROJ-123                                     # file it in Jira, after a preview
```

## Commands

| Command | What it does |
|---|---|
| `/groomie <need \| source> …` | Full breakdown: epic + stories + tasks ([usage](https://github.com/mfozmen/groomie/blob/main/docs/usage.md#start-from-a-need)) |
| `/groomie:stories <need \| source> …` | Epic + stories only: a faster, behaviour-only pass |
| `/groomie:full <need \| source> …` | Same as `/groomie`, explicit |
| `/groomie:tasks <ID>` | Add the task layer to a stories breakdown ([more](https://github.com/mfozmen/groomie/blob/main/docs/usage.md#add-tasks-to-a-stories-breakdown)) |
| `/groomie:revise <ID> <change>` | Split, add, remove or edit a piece in place ([more](https://github.com/mfozmen/groomie/blob/main/docs/usage.md#revise-a-breakdown)) |
| `/groomie:review <ID> [--deep]` | Re-run the self-review; `--deep` adds the independent content review ([more](https://github.com/mfozmen/groomie/blob/main/docs/usage.md#review-a-breakdown)) |
| `/groomie:push <ID>` | Create/update the issues in Jira after a preview ([more](https://github.com/mfozmen/groomie/blob/main/docs/jira-push.md)) |
| `/groomie:config <what you want>` | Customize by conversation: language, personas, repos, issue types… ([more](https://github.com/mfozmen/groomie/blob/main/docs/configuration.md)) |

## How it works

1. **Route.** If the first argument is a Jira key, URL or file, Groomie starts from that source.
   Otherwise the text is your **need**.
2. **Clarify** (need only). It asks one short batch of questions that only you can answer.
3. **Research and verify.** It reads the sources and, when reachable, the code. It checks their
   claims instead of trusting them, and contradictions become questions.
4. **Groom.** It decides each epic's **audience** first (product users or an internal team), then
   writes the epic, stories and tasks.
5. **Save.** It writes `<ID>/<ID>-groomed.md` (with a mermaid diagram), plus a `.json` graph and a
   standalone interactive `.html`.
6. **Self-review.** It checks the shape against the grooming contract and fixes what it finds in
   one pass.
7. **Independent review.** A separate reviewer agent checks the content. Groomie verifies each
   finding, fixes the confirmed ones and tells you what it rejected and why.

## Requirements

- **Claude Code or OpenCode.** The same skills, commands, and `groomie` subagent ship for both.
- **Atlassian MCP** connected — needed whenever a source is a Jira issue or Confluence page,
  and for the opt-in `/groomie:push` writes. A groom whose sources are plain URLs or files
  doesn't need it at all.
- *Optional:* any research capability in your session (a code/knowledge-base MCP, web search,
  subagents). Groomie detects what's available and digs accordingly — none of it is required,
  and nothing is company-specific.

## Documentation

- [**Using Groomie**](https://github.com/mfozmen/groomie/blob/main/docs/usage.md): needs vs sources, modes, revise, review, the output files and
  the visualizer, with an example.
- [**Configuration**](https://github.com/mfozmen/groomie/blob/main/docs/configuration.md): `/groomie:config`, the questions asked on first use,
  and every setting.
- [**Pushing to Jira**](https://github.com/mfozmen/groomie/blob/main/docs/jira-push.md): the preview, idempotent updates, issue types and what
  push never touches.
- [**Why Groomie**](https://github.com/mfozmen/groomie/blob/main/docs/why.md): why epics must close, stories carry the sprint and tasks are
  units of delivery, and why it matters more with AI agents.

---

[Roadmap](https://github.com/mfozmen/groomie/blob/main/docs/ROADMAP.md) · [Contributing](https://github.com/mfozmen/groomie/blob/main/CONTRIBUTING.md) · [MIT license](LICENSE)
