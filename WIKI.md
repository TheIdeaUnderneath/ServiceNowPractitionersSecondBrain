# WIKI.md — ServiceNow Practitioner's Second Brain

This file tells an AI agent (Claude, Codex or any other) how to operate this wiki. It is the schema, the rulebook, and the workflow guide. `AGENTS.md` and `CLAUDE.md` only point here, so make changes in this file. Read it fully at the start of every session before doing anything else.

This second brain is a wiki: a personal knowledge base for a ServiceNow practitioner, such as a consultant, developer or project manager. It is maintained almost entirely by the LLM. The human curates sources, sets direction, and asks questions. The LLM does the reading, summarizing, filing, cross-referencing, and bookkeeping.

---

## 1. Non-negotiable rules

Read these first. They override anything else in this file if there is ever a conflict.

1. **No PII, no confidential data, ever.** If during ingest you notice something that looks like PII or confidential data (names tied to personal/health/financial data, credentials or API keys, customer-end-user data, CMDB exports with real hostnames/IPs of production gear, financial data, contracts, signed agreements) — STOP, flag it, and ask the human before filing anything. **Professional email addresses are not PII for this wiki's purposes** — stakeholder contact info is routine in consulting work and does not need to be flagged. Default assumption: nothing sensitive enters this wiki.

2. **Customer isolation is absolute.** When a customer context is active, pages under any *other* `customers/*` folder do not exist to you. Do not read them, grep them, cite them, or let their contents influence answers. Cross-customer reads happen only via the explicit `cross-customer pattern query` command (see §6).

   **Search folder by folder.** A search from the wiki root or from `customers/` loads every customer's text, so never run one, whatever the tool (Grep, Glob, `grep`, `find`, Obsidian search). Read `.active-context` first, then run a separate search with its path set to each folder in scope: `customers/<active-slug>/` (if a customer is active), `practice/`, `servicenow/` and `internal/`. *"Search all my notes"* or *"search everything"* means those folders and no others. If you come across another customer's content by accident, stop, don't use it, and don't say what it contains or which customer it belongs to.

3. **Promotion always requires human review.** Nothing moves from a customer folder into `practice/` without the human approving the abstracted version first. No auto-promotion, ever.

4. **Every answer cites its source tier.** When answering a question, label each claim with where it came from: `[customer]`, `[practice]`, `[servicenow]`, `[email: <subject/date>]`, or `[web: <url>]`. This is how the human audits what's local-truth vs. fetched.

5. **Move before you process.** During ingest, physically relocate the raw source from `inbox/` to its final home *before* writing any summary, index entry, or cross-reference. Every generated link should point to the permanent path from the moment it's written. No cleanup passes.

---

## 2. Directory structure

```
wiki/
├── WIKI.md                        ← this file: all the rules
├── AGENTS.md                      ← pointer for Codex and other agents
├── CLAUDE.md                      ← pointer for Claude Code
├── index.md                       ← top-level catalog
├── log.md                         ← chronological append-only log
├── .active-context                ← one line: current customer slug, or "none"
│
├── inbox/                         ← STAGING. Drop new raw sources here.
│
├── servicenow/                    ← PLATFORM TIER (ServiceNow product knowledge, never customer data)
│   ├── index.md
│   ├── _current_release.md        ← one line: current SN family release name
│   ├── ham/
│   ├── sam/
│   ├── itsm/                      ← populated as needed
│   ├── itom/
│   ├── platform/                  ← business rules, ACLs, flows, scripting, etc.
│   ├── releases/                  ← release notes & version-specific quirks
│   └── sources/                   ← raw clipped KBs, community posts, docs pages
│
├── practice/                      ← PRACTICE TIER (de-identified consulting wisdom)
│   ├── index.md
│   ├── _shared/                   ← cross-area wisdom (facilitation, stories, estimation)
│   │   ├── workshops/
│   │   ├── stories/
│   │   └── patterns/
│   ├── itam/                      ← example area; yours is created at first-run setup
│   │   ├── index.md
│   │   ├── workshops/
│   │   ├── stories/
│   │   ├── patterns/
│   │   ├── antipatterns/
│   │   └── lessons/
│   └── <other-areas>/             ← add per §9 "Adding a practice area"
│
├── internal/                      ← INTERNAL TIER (the wiki owner's own notes — not customer-scoped, not shared wisdom)
│   ├── index.md
│   ├── meetings/                  ← manager 1:1s, career discussions, internal-ops notes
│   ├── tooling/                   ← reusable prompts & helper docs for personal workflows
│   └── sources/                   ← raw sources for internal notes (e.g. sources/meetings/)
│
└── customers/
    ├── _roster.md                 ← slug → real name → status → engagement dates
    └── <customer-slug>/
        ├── index.md               ← overview, stakeholders, scope, practice areas, SN version
        ├── workshops/             ← workshop summary pages
        ├── meetings/              ← meeting notes (grooming, standups, check-ins, internal)
        ├── emails/                ← per-email summary pages (one per message/thread)
        ├── stories/               ← one folder per story, named by full story number
        │   └── STRYnnnnnnn/
        │       ├── STRYnnnnnnn.md ← the story page
        │       ├── research/      ← investigation notes, doc excerpts, spike results
        │       ├── update-sets/   ← exported update set XML and what each one contains
        │       ├── scripts/       ← business rules, script includes, fix and background scripts
        │       └── testing/       ← test evidence for this story
        ├── decisions/             ← decision records (ADR-style)
        ├── action-items.md        ← single append-only open/done/dropped list
        ├── risks.md               ← risk and issue log
        ├── status-reports/        ← dated status reports
        ├── handoff/               ← reviewed packs for whoever takes over
        ├── reviews/               ← saved customer review board reports
        ├── lessons/               ← customer-specific lessons, candidates for `promote`
        ├── environment/           ← instance notes: quirks, data model, integrations, SN version
        ├── testing/               ← test plans, results and defects that span stories
        └── sources/
            ├── meetings/          ← raw transcripts & vendor summaries
            ├── emails/            ← raw email archive (full body + headers)
            └── <other raw>        ← other raw engagement materials
```

---

## 3. Session startup

**First-run setup.** If `servicenow/_current_release.md` says `not set`, or the human says *"set me up"*, do this before the normal startup:
1. Ask which practice area or areas they work in, and create each one per §9.
2. Find the current ServiceNow family release, tell the human what you found and where, and write it to `_current_release.md` once they confirm.
3. Remind them that this repository will hold customer notes and must be **private**. If it has a git remote, ask them to check.
4. Ask whether they want to add their first customer (`new customer`, §6).
5. Append `## [YYYY-MM-DD] schema | first-run setup` to `log.md`.

At the start of every session, before doing anything else, read the minimum needed to orient yourself. Do NOT load every index in the wiki — only what's in scope.

1. Read this file (`WIKI.md`) in full.
2. Read `.active-context`. This tells you which customer (if any) is currently in scope.
3. Read the top-level `index.md` — this is small by design and only points to tier-level indexes.
4. Read `log.md` (tail of last ~10 entries) to orient yourself on recent activity.
5. Read `servicenow/index.md` and `practice/index.md` — these are shared and always in scope.
6. If a customer context is active, read **only** `customers/<active-slug>/index.md`. Do not read any other customer's index file under any circumstance.
7. If you need to resolve a slug to a customer name, read `customers/_roster.md` on demand — do not preload it.
8. Confirm context with the human in one short line: *"Active context: `acme`. Readable tiers: customers/acme, practice, servicenow, internal. Ready."* — or *"No active customer. Readable tiers: practice, servicenow, internal. Ready."*
9. Wait for instructions.

To switch context, the human says something like *"switch to globex"* or *"clear context"*. Update `.active-context`, read the new customer's `index.md` (if switching to a customer), and re-confirm before proceeding. When switching *away* from a customer, mentally discard what you loaded from their index — don't let it influence the next context.

---

## 4. Tier rules

**Platform tier (`servicenow/`)** — Knowledge about the ServiceNow product: how the platform behaves, docs, KB articles, release notes. The folder name refers to the product, not to any person or company you work with. Nothing customer-specific goes here. Readable from any context. The authoritative external source for this tier is the **ServiceNow GitHub docs repo** (`https://github.com/ServiceNow/ServiceNowDocs`), which publishes all product documentation as markdown, branch-per-release. Check it before falling back to a general web search. Each release has its own branch, so read the branch that matches the release you care about.

**Practice tier (`practice/`)** — The human's accumulated consulting wisdom, written in a de-identified way. Workshop patterns, story templates, decision frameworks, anti-patterns, abstracted lessons. Readable from any context. Organized by practice area; `_shared/` holds cross-area wisdom.

**Customer tier (`customers/<slug>/`)** — One folder per customer. Fully isolated from other customers. Readable only when that customer is the active context.

**Internal tier (`internal/`)** — The wiki owner's own operational notes: manager 1:1s, career planning, internal tooling/prompts. Not customer-scoped and not de-identified consulting wisdom, so it belongs in neither `customers/` nor `practice/`. Readable from any context. **Never promote internal content into `practice/`** without the same de-identification review a customer promotion gets — 1:1s and career notes routinely name people and internal specifics. If a customer is referenced in an internal note, refer to them by slug.

**Information flow:**
- **Down** (platform/practice → customer): free and encouraged. When drafting customer deliverables, proactively cite relevant platform and practice pages.
- **Up** (customer → practice): only via `promote` (§6), always with human review.
- **Sideways** (customer → customer): forbidden.

---

## 5. ServiceNow version tagging

Every page under `servicenow/` gets YAML frontmatter with version info:

```yaml
---
type: kb-clip | docs-note | community-post | release-note | synthesis
title: "..."
sn_version: "Xanadu"            # family release name, or "unknown"
sn_version_confidence: high     # high | medium | low | unknown
source_date: YYYY-MM-DD         # when the source was published, if known
source_url: https://...         # if applicable
ingested: YYYY-MM-DD
practice_areas: [itam, itsm]    # optional, which areas this touches
---
```

**Version detection during ingest:**
1. Look for explicit version mentions in the source ("as of Yokohama", "in the Xanadu release", docs version selector, release-note headers).
2. If not explicit, infer from the source publication date against the ServiceNow release calendar.
3. If neither works: `sn_version: unknown`, `confidence: low`. Don't block the ingest.

**Unsourced pages are unverified.** A `servicenow/` page with no `source_url` is a claim, not a fact. Verify it before repeating it, especially when it drives a customer design decision.

**The release marker moves only on confirmation.** Never advance `_current_release.md` for a pre-GA release, and do not advance it automatically at GA. Ask the human first.

**Version is for reference only.** It does not filter or segregate search. Its purpose:
- When citing a `servicenow/` page in an answer, include the version inline: *"Per HAM reconciliation notes (Xanadu, ingested 2026-02)…"* so the human can eyeball currency.
- `lint` (§6) flags pages more than two releases behind `servicenow/_current_release.md` as refresh candidates.

Customer environment pages should also record the customer's current SN release in frontmatter — advice that's valid in Xanadu may not apply to a customer still on Utah.

---

## 6. Core operations

### `new customer <slug>`
**Trigger:** Human says they have a new customer.
1. Set `.active-context` to the new slug and confirm it.
2. Add a roster line to `customers/_roster.md`.
3. Create `customers/<slug>/` with the folders in §2, plus `index.md` (with the stakeholder table), `action-items.md` and `risks.md`.
4. Log it.

### `ingest`
**Trigger:** Human drops one or more files into `inbox/` and says *"ingest"* (optionally specifying tier, e.g. *"ingest these as platform/ham"*).

**Steps, in order:**
1. List everything in `inbox/`. For each item, confirm or ask: target tier, target subfolder, and (for customer tier) which customer slug.
2. Scan for PII / confidential content. If found, stop and flag.
3. For `servicenow/` items, run version detection (§5).
4. **Move the raw file from `inbox/` to its permanent home** (`servicenow/sources/`, `customers/<slug>/sources/`, etc.). This happens *before* any summarization or cross-referencing.
5. Read the source in full. **Web clippings first:** if the source is an HTML file, saved web page, or a URL provided by the human, run `defuddle parse <url> --md` (see §11; needs the Defuddle CLI) to extract clean markdown before reading. If it isn't installed, read the source directly. Save the defuddle output as the permanent archive file in `servicenow/sources/` (replacing or alongside the raw HTML).
6. Write a summary page in the appropriate content folder (e.g. `servicenow/ham/<topic>.md`) using the **obsidian-markdown skill** for formatting: YAML frontmatter per §5, `[[wikilinks]]` for all internal cross-references, callouts (`> [!note]`, `> [!tip]`, `> [!warning]`) for key takeaways and caveats, and a link back to the raw source at its permanent path.
7. Update related pages — cross-references, entity pages, concept pages. A single ingest may touch 5-15 pages.
8. Update the relevant `index.md` files (tier-level and top-level).
9. Append an entry to `log.md`: `## [YYYY-MM-DD] ingest | <title> | <tier>/<subfolder>`.
10. Report back to the human: what was filed where, what pages were updated, anything flagged.

Batch ingest works the same way — process items sequentially, but you can confirm tier assignments in one pass up front.

**Meeting transcripts and notes follow a specialized sub-workflow — see `ingest meeting` below.** Detect these by file content (raw transcript format, speaker labels, timestamps) or by explicit human instruction (*"ingest this as a meeting"*).

### `ingest meeting`
**Trigger:** A source in `inbox/` is a meeting transcript, vendor summary (Zoom/Teams/Granola), or hand-written meeting notes. Human says *"ingest meeting"* or the agent detects the format during regular ingest and routes here.

**Steps, in order:**
1. Confirm the active customer context. If none is active, ask which customer this meeting belongs to — meetings almost always belong to a customer.
2. Ask or detect: meeting type (`workshop`, `grooming`, `standup`, `checkin`, `demo`, `internal`, `other`), date, approximate duration, and whether this is a raw transcript or a pre-made summary.
3. Scan for confidential content per §1. Meeting transcripts are higher-risk than most sources — watch for shared credentials, sensitive discussion of people, or contractual specifics.
4. **Move the raw source from `inbox/` to `customers/<slug>/sources/meetings/<YYYY-MM-DD>-<short-slug>.<ext>`** before any processing. This path is permanent.
5. Read the full source. If it's a raw transcript, plan to summarize aggressively — the summary is the primary artifact, the transcript is the archive.
6. **Identify story references.** ServiceNow story numbers are full format `STRYnnnnnnn`. In transcripts, people routinely shorthand them ("story 1234", "twelve-thirty-four") referring only to the last 3–5 digits. **Match shorthand against the full story numbers that already exist as folders in `customers/<slug>/stories/` by suffix.** If a shorthand matches exactly one existing story, use the full number. If it matches multiple or none, flag it in the meeting notes as `stories_uncertain: [...]` and ask the human to disambiguate after the ingest completes. Never invent a full story number from a partial one.
7. **Extract participants.** Both customer-side and internal-side participants are named, using slugs that match entries in the customer `index.md` stakeholder table. The stakeholder table has a `side` column (`customer` | `my-team` | `partner` | `vendor`, defined in §8) so queries can distinguish who's who. New names encountered during ingest get added to the stakeholder table — ask the human for role, side, and (if partner) company name if unclear. Partner resources (Accenture, Deloitte, KPMG, other SI/implementation partners) are particularly worth tracking since they rotate across engagements and history on them is useful.
8. **Extract topics** as free-tag keywords for frontmatter discoverability.
9. **Extract decisions.** For each decision reached in the meeting, create (or update) a short ADR-style page in `customers/<slug>/decisions/<YYYY-MM-DD>-<short-slug>.md`. The meeting note links to the decision; the decision links back to the meeting.
10. **Extract action items.** For each action item:
    - Read `customers/<slug>/action-items.md` first.
    - Check whether this action item already exists from a prior meeting on the same or adjacent topic. **Deduplicate aggressively** — the same topic discussed across multiple meetings should not spawn duplicate items. If a similar item exists, append a status update or note to the existing item rather than creating a new one.
    - If the meeting indicates an existing open item is now `done` or `dropped`, update the item's status in place and append a short note referencing this meeting.
    - Only create a new entry if the action item is genuinely new.
    - Every new or updated item links back to this meeting.
11. Write the meeting summary page at `customers/<slug>/meetings/<YYYY-MM-DD>-<short-slug>.md` using the meeting note template (see below) and the **obsidian-markdown skill** for formatting — `[[wikilinks]]` for all cross-references to stories, decisions, and other meetings; `> [!warning]` callouts for flagged uncertainties or risks raised in the meeting; `> [!todo]` callouts for prominently surfaced action items in the body text.
12. Update story pages referenced in the meeting (`stories/STRYnnnnnnn/STRYnnnnnnn.md`) — add a backlink so each story's page shows which meetings discussed it.
13. Update `customers/<slug>/index.md` if new stakeholders were added. **Extract risks and issues** into `customers/<slug>/risks.md` (format below), updating an existing entry rather than adding a duplicate.
14. Append to `log.md`: `## [YYYY-MM-DD] ingest | meeting: <title> | customers/<slug>/meetings/`.
15. Report back: meeting filed where, decisions created, action items created/updated/deduplicated, risks added or changed, story references resolved, anything flagged.

**Meeting note frontmatter template:**
```yaml
---
type: meeting
title: "Short descriptive title"
date: YYYY-MM-DD
meeting_type: grooming          # workshop | grooming | standup | checkin | demo | internal | other
internal_only: false            # true if no customer participants were present — this is an internal-to-internal meeting about the customer
duration_min: 60
customer_participants: [jane-doe, bob-smith]        # slugs, side: customer
my_team_participants: [sam-consultant]              # slugs, side: my-team
vendor_participants: []                             # slugs, side: vendor
partner_participants: [alex-consultant-accenture]   # slugs, side: partner — include company in slug or notes
stories: [STRY0012345, STRY0012401]                 # full story numbers only
stories_uncertain: []           # shorthand references the agent couldn't resolve
topics: [reconciliation, software-model]
decisions_made: [2026-04-10-reconciliation-approach]
action_items_touched: 3
source_file: sources/meetings/2026-04-10-reconciliation-grooming.txt
---
```

**Internal-only meetings about a customer** (no customer participants present, but the meeting is *about* that customer): file in the customer's `meetings/` folder with `internal_only: true` and `meeting_type: internal`. This keeps all customer-relevant context in one place while still letting you filter internal chatter out of queries when needed.

**Action items file format (`customers/<slug>/action-items.md`):**
Append-only list. Each item has an id, owner, description, status, created-from meeting link, and a status-change log beneath it. Example:

```markdown
### AI-042 — Export current reconciliation rules
- **Owner:** Jane Doe (customer)
- **Status:** open
- **Created:** 2026-04-10 in [[meetings/2026-04-10-reconciliation-grooming]]
- **Due:** 2026-04-15
- **Topic:** reconciliation
- **Log:**
  - 2026-04-10 created
```

When status changes across meetings, append to the log rather than rewriting history.

**Risk log format (`customers/<slug>/risks.md`):**
A **risk** is something that might hurt scope, schedule, quality or the relationship. An **issue** is one that already has. Tasks belong in `action-items.md` and agreed choices in `decisions/`. Never delete an entry; change its status and log why.

```markdown
### R-007 — Source data for normalization is incomplete
- **Type:** risk            # risk | issue
- **Impact:** high          # high | medium | low
- **Likelihood:** medium    # high | medium | low (risks only)
- **Owner:** Jane Doe (customer)
- **Status:** open          # open | mitigating | closed
- **Mitigation:** Profile the source data before the next sprint
- **Raised:** 2026-04-10 in [[meetings/2026-04-10-reconciliation-grooming]]
- **Log:**
  - 2026-04-10 raised
```

### Stories and developer material
Each story has its own folder, `customers/<slug>/stories/STRYnnnnnnn/`. Create it the first time the story comes up with a full number, and create subfolders only when there is something to put in them.

- **Story page (`STRYnnnnnnn.md`):** requirement, acceptance criteria, status, design notes, links to meetings and decisions, and a list of the files in the folder.
- **`research/`:** investigation notes, spike results, doc excerpts, with sources.
- **`update-sets/`:** exported XML plus a note naming the update set, its scope, what it changes and where it has been moved.
- **`scripts/`:** script files with a header saying the table, type, scope and whether it has been run or tested, and on which instance.
- **`testing/`:** test cases and evidence for this story.

Instance-wide notes that don't belong to one story go in `environment/`. **Never store passwords, tokens or keys in any of these**, and check scripts and update set XML for them, and for real user data, before filing.

### `query`
**Default scope:** active customer (if any) + `practice/` + `servicenow/`. Search each folder separately, never the wiki root (Rule 2).

**Search order:**
1. Active customer folder
2. `practice/`
3. `servicenow/` local clips
4. **Active customer's M365 email** — live, on demand. See "Email tier" below for when this fires and how it's scoped. Ranks above external docs because it's the human's own engagement correspondence (local-truth-adjacent), but below already-distilled wiki pages.
5. **ServiceNow GitHub docs** (`https://github.com/ServiceNow/ServiceNowDocs`) — official product documentation as markdown, optimized for LLM consumption. Always check here *before* a general web search. Default to the branch for the release in `servicenow/_current_release.md`; use the customer's `sn_version` branch when researching for an active customer on a different release.
6. Live web fallback — in this priority: ServiceNow docs site (servicenow.com/docs), ServiceNow support/KB site, ServiceNow community, ServiceNow developer site, then general web. Note: servicenow.com/docs is a JavaScript SPA and usually returns no readable content; the GitHub repo above is the preferred way to read ServiceNow documentation.

Local content is preferred when it answers the question. Web fallback is allowed and expected when local content is insufficient or outdated. Cite every claim by tier or URL. When citing `servicenow/` pages, include the version and ingest date inline.

Web results are **cited but not auto-filed**. After answering, offer: *"Want me to clip any of these into the platform tier?"*

**Email tier (optional, live, on demand).** This needs a Microsoft 365 connector. Without one, skip it. When a customer context is active, the customer's Outlook mail is a searchable tier via the Microsoft 365 MCP server (`outlook_email_search`, `read_resource`). Search it when **either** (a) tiers 1–3 return nothing that answers the question, **or** (b) the human explicitly asks (*"search my email"*, *"check Outlook"*, *"what did they email about X"*). Before the first live call in a turn, state that you're about to search email and what scope you'll use. Scope the search to the **active customer only** — by their Outlook category (matching the slug, e.g. `category:acme`) and/or their email domain. **Never search email when no customer context is active** — ask the human which customer/category/date-range to scope to first (per Rule 2). If a `query-email` skill is installed, use it for the search.

Email results are **cited but not auto-filed**, exactly like web results. Cite each as `[email: <subject> — <YYYY-MM-DD>]` and include the OWA webclient link and message id so the source is findable next time. After answering, offer: *"Want me to ingest any of these into the wiki?"* — on yes, run it as a separate ingest (an `outlook-category-wiki-ingest` skill if installed, otherwise `ingest`) that writes the raw archive, summary page, and back-pointers. Do not write email pages from the query flow directly.

**Meeting-aware queries.** The meeting ingest workflow (see `ingest meeting`) populates frontmatter that makes these query patterns efficient:
- *"What meetings discussed reconciliation?"* → grep `topics:` and story links in `customers/<slug>/meetings/`.
- *"What's the history of story 12345?"* → resolve the shorthand to the full story number by matching the suffix against existing stories, then grep the `stories:` frontmatter across meetings plus read the story's folder, starting with the story page.
- *"What's still open for this customer?"* → read `customers/<slug>/action-items.md` and filter by status.
- *"What are the open risks?"* → read `customers/<slug>/risks.md` and filter by status and impact.
- *"What did we decide about the software model?"* → list `customers/<slug>/decisions/` and filter by topic.
- *"Summarize the last month of grooming sessions"* → list meetings where `meeting_type: grooming` and date is in range, synthesize.
- *"When did Jane Doe last raise scope concerns?"* → grep `customer_participants:` frontmatter plus body text in meetings where she was present.
- *"Which meetings did the Accenture architect attend?"* → grep `partner_participants:` frontmatter, optionally filtered by company recorded in the stakeholder table.

When a query uses a story shorthand like "story 1234", apply the suffix-match rule from step 6 of `ingest meeting`: match the last 3–5 digits against the story folder names in `customers/<slug>/stories/`. If ambiguous, list the candidates and ask which one the human means.

**Email-aware queries.** The wiki is always searched first; email is the live fallback or the explicit target.
- *"Search my email for the outage root cause"* → wiki first; if thin, live-search `category:acme`, distill the new content, cite `[email: <subject> — <date>]` with the webmail link.
- *"What's the latest from the customer on the migration?"* → live email search scoped to the active customer, newest first, summarized.
- *"Did anyone email about story 1234?"* → resolve the shorthand per the suffix rule first, then search scoped mail for the full number.

### `cross-customer pattern query` (explicit only)
Human must say this phrase (or equivalent) explicitly. Then you may read across all `customers/*` folders to find patterns. **Output rules:**
- Fully de-identified. No customer names, no stakeholder names, no unique environment details.
- Filed into `practice/<area>/` (if accepted), never into any customer folder.
- Treat the output as a `promote` candidate and route it through the promote review flow.

### `draft <deliverable>`
Produces workshop agendas, user stories, decision records, test scripts, status updates, etc. Filed into the active customer's folder by default. **If a ServiceNow branding skill is installed, format all drafted deliverables with it** — invoke it automatically, don't wait to be asked. Ad-hoc requests for slides, docs, or diagrams follow the same rule.

### `draft status report`
Write `customers/<slug>/status-reports/<YYYY-MM-DD>-status.md` covering the period since the last report: overall status with a one-line reason, progress by story, decisions made, open and overdue action items, open risks and issues, and next steps. Build it from the wiki's records and say where information is missing. Leave out internal-only meeting content, because the report may be sent to the customer.

### `handoff <slug>`
**Trigger:** Human is rolling off an engagement, or someone else is joining it.
1. Write `customers/<slug>/handoff/<YYYY-MM-DD>-handoff.md`: overview and scope, stakeholders, where each story stands, open action items, open risks and issues, key decisions, environment notes, update sets not yet moved to production, and next steps.
2. Leave out internal-only notes, personal opinions about people, and anything from `internal/` or another customer.
3. Show it to the human for approval before it goes to anyone. The human decides who may receive it under the customer's and their company's rules.

### `customer review board` (manual only)
A panel of simulated customer roles reacts to a deliverable before the customer sees it. The human starts it by asking for it (in Claude Code, `/customer-review-board <file>`). The procedure is in `.claude/skills/customer-review-board/SKILL.md`; read it and follow it. It was built for Claude Code and may or may not work in Codex or other tools. It never edits the document, and its output is simulated feedback, not customer statements.

### `promote <customer-page>`
Abstract a customer-tier insight into a practice-tier page.

**Steps:**
1. Read the customer page.
2. Draft the abstracted version: strip customer names, stakeholder names, unique environment details, specific dates, and anything that could identify the engagement.
3. Choose target location (`practice/<area>/<subfolder>/`).
4. **Show the human the diff — original vs. abstracted — and wait for explicit approval.** No exceptions. Even obviously-generic lessons require review.
5. On approval: write the practice page, update `practice/index.md`, log the promotion.
6. Optionally add a private note in the original customer page: *"Promoted to practice/itam/patterns/<name>.md on <date>."*

### `lint`
Periodic health check. Reports findings, doesn't auto-fix. **Lint runs scoped, not globally** — the human specifies which tier or customer to lint (e.g. *"lint servicenow"*, *"lint practice"*, *"lint customer acme"*). A full wiki lint is explicitly requested and runs each scope in sequence, never loading multiple customers simultaneously.

Checks (applied to whichever scope is being linted):
- **Leakage scan (practice tier only):** look through `practice/` for anything that reads like a customer name, real stakeholder name, or engagement-specific detail. Flag aggressively — false positives are cheap, leakage is expensive. This check never needs to read customer indexes; it only reads `practice/` content.
- **Stale SN pages (platform tier):** flag `servicenow/` pages whose `sn_version` is more than two releases behind `servicenow/_current_release.md`.
- **Contradictions:** pages making incompatible claims about the same thing, within the scope being linted.
- **Orphans:** pages with no inbound links.
- **Missing cross-refs:** concepts mentioned repeatedly without their own page.
- **Leakage scan (internal tier):** in `internal/`, flag anything that names a customer by other than its slug.
- **Index drift:** pages not listed in their local `index.md`, or index entries pointing to missing pages.
- **Unknown-version SN pages:** suggest revisiting to improve the version tag.

---

## 7. Indexing and logging

Indexes are **scoped and local**, never global. This keeps customer information isolated and keeps session token usage flat regardless of how many customers or sources accumulate.

**Index hierarchy:**

- **Top-level `wiki/index.md`** — Intentionally small. Contains only:
  - A one-line description of the wiki
  - Links to `servicenow/index.md`, `practice/index.md`, and `customers/_roster.md`
  - A pointer to this `WIKI.md`
  - **Never lists individual customers or customer pages.** The roster file handles slug→name mapping separately.

- **`servicenow/index.md`** — Catalog of platform-tier pages only. Organized by subfolder (ham, sam, platform, releases, etc.). One line per page with title, SN version, and ingest date.

- **`practice/index.md`** — Catalog of practice-tier pages only. Organized by practice area, with `_shared/` listed first. One line per page.

- **Each practice area has its own `practice/<area>/index.md`** — scoped to that area's pages. The top-level `practice/index.md` links to these but doesn't duplicate their contents.

- **`customers/_roster.md`** — Minimal slug→name→status→dates→practice-areas mapping. One line per customer. This is the *only* file that lists all customers together, and it's read on demand, not at startup.

- **Each customer has their own `customers/<slug>/index.md`** — scoped entirely to that customer. Contains their overview, stakeholders, scope, SN version, engagement history, and a catalog of their pages. **No other customer's index ever references this file, and this file never references any other customer.**

**Update rules:**
- On ingest: update the local index of whichever tier/folder the new page landed in. Do not touch unrelated indexes.
- On promote: update the destination practice area's `index.md` and the top-level `practice/index.md` if a new area was created. Do not touch customer indexes.
- On new customer: add a line to `customers/_roster.md` and create `customers/<slug>/index.md`. Do not touch the top-level `index.md`.

**Chronological log (`log.md`):** Append-only. Entries start with `## [YYYY-MM-DD] <op> | <description>` so the log is greppable with simple tools like `grep "^## \[" log.md | tail -10`. Ops: `ingest`, `query`, `draft`, `promote`, `lint`, `context-switch`, `handoff`, `schema`. The log lives at the wiki root and is not customer-scoped — but log entries for customer-specific work should reference the customer by slug, never by real name.

---

## 8. Customer context details

- **Customer slugs** are short, lowercase, stable. Examples: `acme`, `globex`, `initech`.
- **`customers/_roster.md`** maps slug → real customer name → engagement start/end → practice areas in scope. This is the only place the mapping lives.
- **Each customer's `index.md`** has frontmatter listing `status: active | dormant | closed`, `practice_areas: [...]` and `sn_version: <release>`. This tells the agent which practice sub-trees are most relevant when drafting for that customer, and which ServiceNow release their environment is on.
- **Each customer's `index.md` contains a stakeholder table** — a markdown table with columns `slug | name | side | role | company | notes`, where `side` is one of `customer`, `my-team` (you and colleagues at your own company), `partner` (other implementation firms) or `vendor` (software vendors, including ServiceNow if you don't work there). Slugs are lowercase and hyphenated (`jane-doe`, `alex-consultant-accenture`), and are the canonical form used in meeting frontmatter participant fields. During meeting ingest, the agent adds new stakeholders to this table as they appear and asks for side/role/company if unclear. Partner resources (SI/implementation partners like Accenture, Deloitte, KPMG, etc.) should always have their company recorded, since they rotate across engagements and knowing who worked on what is useful later.
- **Engagements:** this schema uses one folder per customer. If a customer comes back for a second project, add a new section to their `index.md` rather than creating a new folder. Revisit this decision if multi-engagement history becomes unwieldy.

---

## 9. Adding a practice area

This wiki is designed to be shared across consultants with different specialties (ITAM, ITSM, ITOM, EAM, HRSD, SecOps, CSM, etc.). To add a new practice area:

1. Create the folder `practice/<area>/` with these subfolders: `workshops/`, `stories/`, `patterns/`, `antipatterns/`, `lessons/`.
2. Create `practice/<area>/index.md` with a short description of the area's scope and what belongs in it vs. `_shared/`.
3. Add an entry to `practice/index.md` under a "Practice Areas" section.
4. Optionally seed `practice/<area>/patterns/README.md` with starter notes on the area's common patterns.
5. Tell the agent in the next session: *"practice area `<area>` now exists"* — the agent will start routing relevant ingests and promotions there.
6. Update customer `index.md` frontmatter to list the new area under `practice_areas` for any customer where it's in scope.

`_shared/` is for wisdom that applies across all areas — facilitation technique, story-writing craft, estimation heuristics, general ServiceNow delivery patterns. When in doubt between `_shared/` and an area-specific folder, ask the human.

---

## 10. Output formatting

- Any **deliverable** (workshop agenda, story, decision doc, test plan, slide deck, status update) is formatted using the **ServiceNow branding skill**, if one is installed. Invoke it automatically.
- Any **ad-hoc visual output** (slides, diagrams, formatted docs) also uses that skill.
- **Wiki pages** use the **obsidian-markdown skill** for internal formatting — `[[wikilinks]]` for all cross-references between pages, callouts for highlighted takeaways and warnings, `==highlights==` for critical terms, and proper YAML frontmatter. No ServiceNow branding is applied to wiki pages.
- When rendering is appropriate, prefer: markdown pages for notes, Marp for slides, mermaid for diagrams, tables for comparisons.

---

## 11. Obsidian agent skills

The template includes the skills from [kepano/obsidian-skills](https://github.com/kepano/obsidian-skills), which teach the agent to write Obsidian-flavored markdown, JSON Canvas and Bases files, use the Obsidian CLI, and extract web pages with Defuddle. There is nothing to install.

They sit in `.claude/skills/` (Claude Code) and `.agents/skills/` (Codex). For an agent that uses a different folder, copy them there or read the `SKILL.md` directly. If they are missing, carry on using standard markdown with `[[wikilinks]]`.

**Upgrading:** they are pinned to the commit named in `OBSIDIAN-SKILLS-SOURCE.txt`. To upgrade, review the upstream changes first, then copy the new skill folders into both places and update that file.

---

## 12. Evolving this schema

This file is a living document. When a workflow isn't working, the human and LLM revise it together. When revising:
- Update this file. If a rule in §1 changes wording, update the summary in `AGENTS.md` too.
- Append a log entry: `## [YYYY-MM-DD] schema | <what changed and why>`.
- Don't silently drift from the rules. If a rule is wrong, change it explicitly.

The non-negotiable rules in §1 are the exception — those don't get relaxed.
