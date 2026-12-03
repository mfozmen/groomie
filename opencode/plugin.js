import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..")
const skillsDir = path.join(root, "skills")
const commandsDir = path.join(here, "commands")
const agentsDir = path.join(root, "agents")

const TOOLS_NOTE = [
  "- Use the tools this session actually exposes; OpenCode's equivalents are",
  "  `read`, `grep`, `glob`, `webfetch`, `websearch`, `task` and `bash` when available.",
]

const GROOMIE_NOTE = [
  "You are running inside OpenCode.",
  "",
  "- Load the groomie skill with the `skill` tool: `skill({ name: \"groomie\" })`.",
  ...TOOLS_NOTE,
  "- Run the skill in this thread; you are the dedicated `groomie` subagent.",
].join("\n")

const REVIEWER_NOTE = [
  "You are running inside OpenCode.",
  "",
  `- The groomie skill's references live under \`${path.join(skillsDir, "groomie", "references")}\`; read them with \`read\`.`,
  ...TOOLS_NOTE,
  "- You are the dedicated `groomie-reviewer` subagent; never edit files.",
].join("\n")

const COMMANDS = [
  {
    name: "groomie",
    file: "groomie.md",
    description:
      "Plan the work for a need you describe — or groom a Jira issue, Confluence page, URL, or file — into an epic / user-story / technical-task breakdown as markdown. Usage: /groomie <need | source> [<source> …] (full) · /groomie:stories <need | source> …",
  },
  {
    name: "groomie:full",
    file: "full.md",
    description:
      "Plan a need you describe — or groom a Jira issue, Confluence page, URL, or file — into a FULL epic / user-story / technical-task breakdown. Usage: /groomie:full <need | source> [<source> …]",
  },
  {
    name: "groomie:stories",
    file: "stories.md",
    description:
      "Plan a need you describe — or groom a Jira issue, Confluence page, URL, or file — into an epic + user stories only (no technical tasks). Usage: /groomie:stories <need | source> [<source> …]",
  },
  {
    name: "groomie:tasks",
    file: "tasks.md",
    description:
      "Add the technical-task layer to an existing epic + user-stories breakdown, preserving them — the stories→full upgrade. Usage: /groomie:tasks <ID>",
  },
  {
    name: "groomie:revise",
    file: "revise.md",
    description:
      "Revise an already-produced Groomie breakdown in place — add / remove / split / edit an epic, story, or task. Usage: /groomie:revise <ID> <change>",
  },
  {
    name: "groomie:review",
    file: "review.md",
    description:
      "Review an existing Groomie breakdown against the grooming contract — leak scan, shape, sections, diagram — and fix violations in one bounded pass; --deep adds an independent content review. Usage: /groomie:review <ID> [--deep]",
  },
  {
    name: "groomie:push",
    file: "push.md",
    description:
      "Push a finalized breakdown into Jira via MCP — creates/updates the epic, stories, tasks, bugs and their links, idempotently, only after you approve a preview. Usage: /groomie:push <ID>",
  },
  {
    name: "groomie:config",
    file: "config.md",
    description:
      "Customize Groomie by conversation — set the output language, repo→discipline map, disciplines, personas, docs policy, granularity, Jira issue types, or story title style without hand-editing a file. Usage: /groomie:config <what you want>",
  },
]

const AGENTS = [
  {
    name: "groomie",
    file: "groomie.md",
    note: GROOMIE_NOTE,
    description:
      "Groom ONE messy, single-feature idea — a Jira issue, Confluence page, URL, or file source set — into an epic / user-story / technical-task breakdown by running the groomie skill faithfully. Use this agent ONLY when the grooming must happen inside a subagent, e.g. an orchestration flow that fans work out to agents. In the normal case, prefer invoking the groomie skill DIRECTLY in the main thread (or via /groomie <source> …). Read-only against Jira.",
  },
  {
    name: "groomie-reviewer",
    file: "groomie-reviewer.md",
    note: REVIEWER_NOTE,
    description:
      "Independently review ONE Groomie breakdown's content — are the stories and tasks right, needed, complete, and written for the right audience? Dispatched by the groomie skill after a groom or /groomie:tasks, and by /groomie:review --deep. Returns evidence-backed findings; never edits files or touches Jira.",
  },
]

function read(file) {
  try {
    return fs.readFileSync(file, "utf8")
  } catch {
    return undefined
  }
}

function stripFrontmatter(markdown) {
  if (!markdown.startsWith("---")) return markdown
  const end = markdown.indexOf("\n---", 3)
  if (end === -1) return markdown
  return markdown.slice(end + 4).replace(/^\r?\n/, "")
}

function addCommand(config, entry) {
  if (config.command?.[entry.name]) return
  const markdown = read(path.join(commandsDir, entry.file))
  if (markdown === undefined) return
  config.command ??= {}
  config.command[entry.name] = {
    description: entry.description,
    template: markdown.trim(),
  }
}

function addAgent(config, entry) {
  if (config.agent?.[entry.name]) return
  const markdown = read(path.join(agentsDir, entry.file))
  if (markdown === undefined) return
  config.agent ??= {}
  config.agent[entry.name] = {
    description: entry.description,
    mode: "subagent",
    prompt: `${entry.note}\n\n${stripFrontmatter(markdown).trim()}`,
  }
}

export const GroomiePlugin = async () => {
  return {
    config(config) {
      if (fs.existsSync(skillsDir)) {
        config.skills ??= {}
        const paths = (config.skills.paths ??= [])
        if (!paths.includes(skillsDir)) paths.push(skillsDir)
      }

      config.command ??= {}
      for (const entry of COMMANDS) addCommand(config, entry)

      for (const entry of AGENTS) addAgent(config, entry)
    },
  }
}

export default GroomiePlugin
