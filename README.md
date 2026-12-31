# ServiceNow Practitioner's Second Brain — Setup & User Guide

A second brain for ServiceNow consultants, developers and project managers: a personal knowledge base maintained almost entirely by an LLM agent. You curate sources and ask questions. The LLM does the reading, summarizing, filing, cross-referencing, and bookkeeping.

Based on [Andrej Karpathy's LLM Wiki pattern](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f), adapted for consulting work where strict customer isolation matters. The original idea file — written by Karpathy and released as a GitHub gist on April 4, 2026 — describes the general pattern of using an LLM to incrementally compile a persistent markdown wiki from raw sources instead of re-deriving knowledge on every query. The schema in `WIKI.md` takes that pattern and tailors it to ServiceNow technical consulting: separate tiers for platform, practice, customer and internal content, per-customer isolation, meeting-transcript ingestion with participant and story tracking, and a promote workflow for pulling de-identified lessons up into your reusable practice library. If you want to understand the underlying philosophy, read the original gist first — this README and `WIKI.md` assume you are sold on the pattern and just want to run it for consulting work.

*This is an independent project from The Idea Underneath. It is not affiliated with, endorsed by or supported by ServiceNow.*

---

## What this gives you

- A local markdown wiki that accumulates knowledge across every engagement.
- Separate customer folders, with rules that tell the agent to use only the active customer's. See [the limits](#before-you-put-customer-notes-in-it).
- A shared **platform tier** (`servicenow/`, meaning the product) for ServiceNow KB articles, docs, community posts, release notes.
- A shared **practice tier** for your consulting wisdom, de-identified and reusable across engagements.
- An **internal tier** for your own notes.
- Optional live search of the active customer's Outlook mail.
- Meeting transcript ingestion that extracts participants, stories, decisions, action items and risks automatically.
- A folder per story for research, update sets, scripts and test evidence.
- Risk logs, status reports and engagement handoff packs.
- A customer review board that pressure-tests a deliverable before the customer sees it.
- The ability to ask things like *"what meetings discussed reconciliation?"* or *"what's still open for this customer?"* and get real answers.

---

## Prerequisites

1. **Obsidian** — [obsidian.md](https://obsidian.md). Free. This is your viewer/browser for the wiki.
2. **An AI agent that can read and write local files.** Options:
   - Claude Code (what this was designed and used with)
   - OpenAI Codex, or another agent that reads `AGENTS.md`
   - ChatGPT can't pick up these files from a folder on its own. Add the folder as a local project, or upload the files, and tell it to read `WIKI.md`.
3. **Git** (strongly recommended) — gets your copy onto your machine and gives you version history. You can also download a ZIP.
4. **Obsidian Web Clipper** (optional) — browser extension that converts web articles to markdown. Useful for quickly grabbing ServiceNow community posts, KB articles, and docs pages into `inbox/`.
5. **Defuddle CLI** (optional) — cleans up web pages before ingest. Without it, the agent reads the page directly.
6. **Pandoc** (optional) — converts drafts to Word. Without it, deliverables stay in markdown.
7. **Microsoft 365 connector** (optional) — enables email search and ingest. Without it, the email features are skipped.
8. **Obsidian CLI** (optional) — enables the LLM to interact with a running Obsidian instance (search, read backlinks, manage properties) instead of raw filesystem operations. The agent skills include instructions for it, but it works without it too.

---

## Setup

### Before you put customer notes in it

> [!IMPORTANT]
> - **Keep your copy private.** It will hold customer notes.
> - **What the agent reads goes to its AI provider.** The files sit on your computer and in your private GitHub repository, but the agent also sends what it reads to the company that runs the model. Check how your plan handles that data, including whether it can be used for training. For Claude Code, see [Data usage](https://code.claude.com/docs/en/data-usage).
> - **Get approval first.** Meeting notes and design decisions are often confidential under your contract. Only add what your customer and your company allow, both in this repository and with your AI provider. If you aren't sure, ask before you add it.
> - **Some things never go in,** even with approval: passwords and keys, personal data about a customer's users, contracts, financial or health data, and exports with real production hostnames or IP addresses.
> - **Customer isolation is a rule, not a lock.** The agent is told to stay out of other customers' folders, but nothing technically stops it, and it can make mistakes. If two customers must be kept strictly apart, use a separate copy for each.

### Step 1 — Create your copy

On this repository's GitHub page, choose **Use this template**, then **Create a new repository**, and select **Private**. Clone it to your machine:

```bash
git clone <your-private-repo-url> second-brain
```

### Step 2 — Open it

Open the folder in your AI agent. For example:

```bash
cd second-brain
claude        # or: codex
```

To browse it, open the same folder in Obsidian with **Open folder as vault**.

### Step 3 — Say "set me up"

The agent asks which practice area you work in, records the current ServiceNow release and offers to add your first customer.

### What's in the box

```
second-brain/
├── WIKI.md            all the rules; the only rules file you edit
├── AGENTS.md          points Codex and other agents to WIKI.md
├── CLAUDE.md          imports WIKI.md into Claude Code
├── inbox/             drop new sources here
├── servicenow/        ServiceNow product knowledge
├── practice/          your de-identified consulting wisdom
├── internal/          your own notes
├── customers/         one isolated folder per customer
├── .claude/           skills and the review board for Claude Code
└── .agents/           skills for Codex
```

### Getting updates

A copy made from a template doesn't receive later changes. To update, copy the newer `WIKI.md` and skill folders into yours. If you have edited `WIKI.md`, compare the two first.

---

## Daily workflow

### Starting a session

Open Obsidian and your LLM agent side-by-side. At the start of every session, the agent will read `WIKI.md`, check `.active-context`, and confirm which customer (if any) is in scope. Example:

> *"Active context: `acme`. Readable tiers: customers/acme, practice, servicenow, internal. Ready."*

If you need to switch customers:

> Switch to globex

If you want to work on non-customer stuff (platform research, practice-tier improvements):

> Clear context

### Adding a new customer

> New customer: Globex. Slug `globex`. Starting ITAM engagement today. They're on Xanadu.

The agent will create `customers/globex/`, add them to `_roster.md`, and set up the folder with stakeholder table, empty subfolders, etc.

### Ingesting sources

**1. Drop files into `inbox/`.** Any format the agent can read — PDFs, markdown, text files, transcripts, Obsidian Web Clipper output.

**2. Tell the agent to ingest.** Examples:

> Ingest the file in inbox. This is a ServiceNow KB article about HAM reconciliation rules, platform tier.

> Ingest everything in inbox as customer-tier for Acme. The transcript is a grooming session, the PDF is their current-state CMDB export documentation.

> Ingest this meeting — it's a workshop with Acme from today.

**3. The agent routes, scans for sensitive content, moves files to their permanent home, summarizes, cross-references, and updates indexes.** You'll see a report of what was filed where.

### Asking questions

Questions are scoped to the active customer (if any) plus the shared tiers. ServiceNow questions that local pages can't answer go to the official [ServiceNow docs on GitHub](https://github.com/ServiceNow/ServiceNowDocs) before a general web search. Examples:

> What did we decide about the software model in the last three grooming sessions?

> Has this customer's team raised concerns about discovery coverage before?

> What's still open as an action item for Acme?

> What are the open risks for Acme?

> Story 1234 — what's the latest?

> What does ServiceNow docs say about HAM reconciliation rule sequencing? Check local first, then web if needed.

### Drafting deliverables

> Draft a workshop agenda for next Tuesday's software model grooming session with Acme.

> Draft stories for the reconciliation rule redesign based on the decisions we captured in last week's meetings.

> Draft a decision record for the software entitlement approach we landed on yesterday.

Drafts are filed into the active customer's folder. If you have a ServiceNow branding skill installed, they are formatted with it. This repo doesn't include one.

### Stories and developer work

> Create a story folder for STRY0012345 and file these scripts and the update set under it.

Each story gets its own folder for research, update sets, scripts and test evidence. Instance-wide notes go in the customer's `environment/` folder. Don't file passwords or tokens.

### Status reports and handoff

> Draft a status report for Acme.

> Prepare a handoff for Acme.

The handoff is a reviewed summary for whoever takes over. You approve it before it goes to anyone.

### Customer review board

> /customer-review-board customers/acme/decisions/2026-04-10-reconciliation-approach.md

Simulated customer roles (executive sponsor, platform owner, developer, the skeptic and more) react to your document, and you get one consolidated report. It never edits the document. The personas are written for IT asset management work, so edit the files in `personas/` for other areas. A full panel runs about 20 reviewers, which uses a lot of tokens; `--panel auto` runs fewer. It was built for Claude Code and may or may not work in Codex or other tools.

### Searching email (optional)

> Search my email for what they said about the migration.

Needs the Microsoft 365 connector and an active customer. Tag that customer's mail with an Outlook category matching the slug. Results are cited and are only saved if you ask.

### Promoting lessons to the practice tier

When you learn something generalizable from a customer engagement:

> Promote customers/acme/lessons/reconciliation-sequencing.md to practice/itam/patterns/

The agent will draft a de-identified version, show you the diff, and wait for your approval before filing it into `practice/`. Nothing moves up without your review.

### Cross-customer pattern queries

When you want to find patterns across all your engagements (for practice-tier development, not for advising any single customer):

> Cross-customer pattern query: across all my HAM Pro engagements, what are the most common reasons reconciliation rules get redesigned after go-live?

Output is required to be de-identified and is routed through the same review flow as `promote`.

### Health checks

Periodically:

> Lint the practice tier.

> Lint customer acme.

> Lint servicenow — check for stale pages.

Lint reports findings (contradictions, orphans, leakage, stale versions, missing cross-refs) but doesn't auto-fix. You decide what to act on.

---

## Command reference

| Command | What it does |
|---|---|
| `switch to <slug>` | Change active customer context |
| `clear context` | Unset active customer (platform/practice work only) |
| `new customer: <name>` | Create customer folder, roster entry, stakeholder table |
| `draft status report` | Progress, decisions, actions and risks since the last report |
| `handoff <slug>` | Reviewed handoff pack for whoever takes over |
| `ingest` | Process files in `inbox/` (the agent will ask for tier if unclear) |
| `ingest meeting` | Specialized flow for transcripts/meeting notes |
| `query <question>` | Ask a question scoped to active context |
| `cross-customer pattern query <question>` | Read across customers for de-identified patterns |
| `draft <deliverable>` | Create workshop agendas, stories, decisions, test plans, etc. |
| `search my email` | Live search of the active customer's mail (optional) |
| `promote <path>` | Move a customer-tier insight to practice tier (requires review) |
| `lint <scope>` | Health check — `practice`, `servicenow`, `customer <slug>`, or full |
| `add practice area <name>` | Scaffold a new practice area (ITSM, ITOM, etc.) |

You don't have to type these literally. Natural language works — *"switch to acme"*, *"can you ingest what's in the inbox?"*, *"what's still open?"*. The command names are just conventions `WIKI.md` uses internally.

---

## Working in Obsidian

Obsidian is your window into the wiki. A few features worth knowing:

- **Graph view** (left sidebar) — shows the shape of your wiki. Which pages are hubs, which are orphans, which clusters are forming. Very useful as it grows.
- **Backlinks panel** — on any page, shows every other page that links to it. This is how story pages automatically accumulate meeting references without anyone maintaining them manually.
- **Quick switcher** (Cmd/Ctrl+O) — jump to any page by name.
- **Global search** (Cmd/Ctrl+Shift+F) — full-text search across the vault.
- **Markdown rendering** — just reads the files the agent writes. No configuration needed.

Optional plugins worth considering:
- **Dataview** — lets you write queries over frontmatter, e.g. *"show me all open action items across all customers"* (though this breaks isolation, so use carefully).
- **Marp** — if the agent drafts you a slide deck in Marp format, this plugin renders it.

---

## Rules you should know

A few things baked into `WIKI.md` that affect how you work:

1. **No PII, and no confidential data of these kinds.** Don't ingest customer end-user data, CMDB exports with real production hostnames, contracts, credentials, financial data, or health data. Professional email addresses are fine. The agent is told to stop and flag anything suspicious during ingest, but check files yourself first. Other customer notes need the approval described in [Before you put customer notes in it](#before-you-put-customer-notes-in-it).
2. **Customers stay separate.** The agent is told to refuse if you ask it to "use what we did at Acme to advise Globex." That's by design, but it's an instruction and not a security control. If there's a pattern worth reusing, promote it to `practice/` first with the names stripped out.
3. **Promotion always requires your review.** The agent never auto-moves customer insights to the practice tier. You see a diff and approve each one.
4. **Meetings are the main ingest volume.** Raw transcripts get aggressively summarized; the transcript is archived, the summary is the primary artifact.
5. **Story shorthand is resolved by suffix match.** If you say "story 1234," the agent matches the last few digits against existing full story numbers in the active customer's `stories/` folder. If ambiguous, it asks.

---

## Troubleshooting

**The agent isn't following the rules.**
At the start of the session, tell it: *"Re-read WIKI.md in full before doing anything else."* Agents sometimes skim on long sessions, and with a tool other than Claude Code the pointer in `AGENTS.md` may not have been followed. To check, ask which customer context is active.

**I accidentally asked about Customer A while Customer B was active.**
The agent should refuse or ask you to clarify. If it didn't, tell it to ignore what it just said, switch context properly, and ask again. Consider that a schema bug and maybe tighten the wording in WIKI.md §4.

**The inbox has 20 things and I don't remember where they came from.**
Just tell the agent: *"List what's in inbox and help me route each one."* It'll read each file and propose a tier, and you approve or correct.

**A KB article I ingested months ago is now outdated.**
Run `lint servicenow`. It flags pages more than two releases behind the current SN release as refresh candidates. Update `servicenow/_current_release.md` whenever a new family release ships so lint knows what "current" means.

**The wiki is getting too big for the agent to read at session start.**
It shouldn't — the session startup is designed to load only the active customer's index plus the two shared tier indexes. If startup feels heavy, check whether the top-level `index.md` accidentally grew to list customer pages (it shouldn't; only `customers/_roster.md` lists customers). Fix the top-level index and it'll be lean again.

**I want to add a new practice area.**
Follow section 9 of `WIKI.md`. Create the folder, add the standard subfolders, and tell the agent in the next session it exists. About 30 seconds of work.

---

## Sharing this with another practitioner

Send them a link to the template repository, not to your copy. Their second brain starts empty and grows with their own work.

**Do not share wiki contents across consultants**, apart from a handoff pack you have reviewed and are allowed to share. The isolation model is per-person. If two consultants work the same engagement and want to share notes, the right path is exporting specific de-identified findings into the practice tier of each person's own wiki, not merging customer folders.

---

## Evolving the setup

`WIKI.md` is a living document. When something isn't working, edit it and append a `schema` entry to `log.md` explaining what changed and why. The non-negotiable rules in §1 are the exception — those stay fixed.

The first version of any knowledge base schema always needs tuning once it meets reality. Expect to revise after the first few weeks of real use.

---

## License

Released into the public domain under the [Unlicense](LICENSE). Use it, change it and share it. Based on Andrej Karpathy's LLM Wiki pattern.
