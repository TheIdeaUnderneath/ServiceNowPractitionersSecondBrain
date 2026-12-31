---
name: customer-review-board
description: Run a panel of up to 21 simulated customer stakeholder roles (executive sponsor, platform owner, architect, product owner, PM, SAM and HAM specialists, security, CMDB, developer, the Skeptic, and others) against a deliverable before it goes to the customer, then present their consolidated feedback on screen. Read-only; never modifies the document. Manual use only. Use when the user says "run the review board", "customer review", "how will the customer react to this", or wants a deliverable pressure-tested from the customer's point of view.
argument-hint: <file(s)> [--customer <slug>] [--tone cooperative|typical|hostile] [--panel all|auto|<id,id,...>]
disable-model-invocation: true
---

# Customer Review Board

Simulates how a customer's stakeholders will react to a deliverable, and reports that feedback to the user. Invoked manually only.

The personas are **generic roles**, not stand-ins for named individuals. Never map a persona to a real person at the customer, and keep names out of the context brief.

> [!note] Tool support
> This skill was built for Claude Code and relies on its subagents. It may or may not work in Codex or other tools. Where subagents aren't available, review as one persona at a time, following `.claude/agents/customer-persona-reviewer.md`, and say in the report that the reviews were not independent.

## Hard rule: read-only

**Never edit, move, rename, reformat or "fix" the document(s) under review.** Do not offer edits inline as you go. The only files this skill writes are:

- temporary working files in `.claude/tmp/crb/<run-id>/`, which are deleted at the end of the run
- a saved report, and only if the user explicitly asks for one after seeing the feedback

## Wiki map

- **Customer tier root:** `customers/<slug>/`. `customers/_roster.md` maps slug to real name; read it only if the real customer name is needed.
- **Current customer:** the slug in `.active-context`. Override with `--customer <slug>`. If `.active-context` is `none` and no flag is given, ask. Never guess between customers.
- **Customer isolation (WIKI.md Rule 2):** load only the current customer's folder plus `practice/` and `servicenow/`. Never read, grep or cite another customer's files, and never pass another customer's paths to a subagent.
- **Per-customer files to load for the brief** (skip any that are missing or empty):
  - `customers/<slug>/index.md`: overview, scope, SN release (`sn_version`), practice areas, and any warning callouts. Use these callouts as the source of open risks. **Ignore the stakeholder table's names** (see the brief rules below).
  - `customers/<slug>/action-items.md`: open items only.
  - `customers/<slug>/risks.md`: open and mitigating risks and issues.
  - `customers/<slug>/decisions/`: decision records. This folder may be empty; decisions are often only in meetings and environment pages.
  - `customers/<slug>/meetings/`: read the frontmatter (`decisions_made`, `topics`) of every meeting and the body of the 3 most recent plus any whose `topics` overlap the document.
  - `customers/<slug>/environment/`: design, architecture and integration pages. Grep for topics that appear in the document, then read the matches. Pages marked "CURRENT" win over pages marked "superseded" or "partly superseded"; list superseded pages as history only.
  - `customers/<slug>/emails/index.md`: recent correspondence themes.
  - `customers/<slug>/stories/`: only stories the document references.
  - `customers/<slug>/testing/` and `workshops/`: if present and relevant.
- **Story-number format:** read it from the folder names in `stories/` and the customer index (for example, bare 9-digit numbers or `STRYnnnnnnn`) and record it in the brief.
- **Licensed products and SKUs:** there is no dedicated file. Derive them from the index Scope and `environment/` pages. If they can't be determined, say "unknown" in the brief. Don't guess.
- **Practice and platform references:** the relevant `practice/<area>/index.md` and `servicenow/index.md`; follow links only when relevant (SAM Pro, HAM Pro, release behavior).
- **Saved reports:** `customers/<slug>/reviews/<YYYY-MM-DD>-<document-slug>-review-board.md`, with frontmatter `type: review-board`, `title`, `date`, `document`, `document_type`, `tone`. After saving, add a line to the customer's `index.md` Pages list and append `## [YYYY-MM-DD] draft | review-board: <document name> | customers/<slug>/reviews/` to `log.md` (reference the customer by slug only).

## Inputs

- **Document(s):** paths given as arguments. If none are given, ask which file(s) to review.
- **`--customer <slug>`:** optional; see the Wiki map rule above.
- **`--tone`:** `cooperative`, `typical` (the default) or `hostile`. If the user hasn't set a tone and the customer context describes the account's temperament, use that.
- **`--panel`:** which personas to run.
  - `all` (the default): every file in `personas/`.
  - `auto`: always run the `core` tier personas (01–06) and the Skeptic. For every other persona, read its "Stays silent when" line and skip it only if the document clearly falls inside that description. When in doubt, include it.
  - `<id,id,...>`: run only the listed persona `id`s (from each file's frontmatter), plus the Skeptic.

## Procedure

### 1. Set up the run

- Delete any leftover folders under `.claude/tmp/crb/` from earlier runs. They hold customer context and should not persist.
- Create `.claude/tmp/crb/<run-id>/`, where `<run-id>` is a timestamp.
- Extract each document to plain text in that folder. Never convert in place.
  - `.md` and `.txt` files: copy the text.
  - `.pdf` files: use the Read tool and save the text. Keep page markers such as `[Page 3]`.
  - `.docx`, `.pptx` and `.xlsx` files: use `markitdown` if it's available. Otherwise use `pandoc` for `.docx`, or a short Python script with `python-pptx` or `openpyxl`. Keep slide numbers (`[Slide 4]`), sheet names and headings so personas can cite locations. If a converter would need to be installed, ask first.
  - Speaker notes, comments and hidden slides: include them, clearly labeled. Customers sometimes see them.
- Identify the **document type**, such as SOW, solution design, user stories, workshop deck, test plan, status report, runbook or demo script. Record a one-line purpose ("Phase 1 HAM Pro solution design for steering committee sign-off") and the **intended audience**, meaning who will actually read and act on it (for example, "steering committee", "customer platform team developers", "SAM process owner for sign-off"). If the audience isn't clear from the document or the request, ask.

### 2. Build the customer context brief

Load the current customer's context according to the Wiki map, and write a brief of no more than about 1,500 words to `.claude/tmp/crb/<run-id>/context-brief.md` containing:

- Customer (use the slug; use the real name only if the document itself does), industry, size and ITAM maturity if known
- SN release and licensed ServiceNow products relevant to ITAM, plus incumbent or adjacent tools (Flexera, Snow, SCCM, Intune, Jamf, ERP, procurement system)
- Engagement phase, goals and success criteria
- **Role-level structure, with no names.** Describe how the customer is organized in terms the personas can use: which roles exist (for example, "a SAM process owner, a platform owner and technical leads exist"), who works in the native UI versus a custom front end, and which of the 21 persona roles have no clear counterpart. **Never include a person's name, and never map a persona to an individual.**
- Key decisions already made, which the document should honor. Cite the source page for each.
- Open risks and open action items relevant to this document (describe by topic, not by owner name)
- Customer terminology and story-number format
- Account temperament, plus the `--tone` setting for this run
- **Cost posture:** state "cost is not a gating concern for this review" unless the wiki records a specific budget decision or constraint relevant to the document. Include only such recorded constraints; do not add generic budget or ROI worries
- Document type, purpose and intended audience from step 1

Every persona reads this brief instead of reading the wiki directly. That keeps the reviewers consistent and the customer isolation intact.

### 3. Convene the panel

Select personas per the `--panel` setting (default: all of them). Launch the `customer-persona-reviewer` subagent once per selected persona, **in parallel batches of up to 7**. For each one, pass:

- the persona file path: `.claude/skills/customer-review-board/personas/<file>.md`
- the context brief path
- the extracted document path(s)
- a one-line reminder: "Review as this role. Read only these paths. Return only the specified format. Do not write any files."

Personas review independently. Do not share one persona's output with another.

If a subagent returns malformed output, re-run that persona once. If it fails again, note it in the report and continue.

### 4. Synthesize and present on screen

Consolidate every response into the report below and print it in the conversation. Be faithful to what the personas said: don't soften blockers and don't add findings of your own. **Keep cost in proportion:** cost, budget and effort points are one concern among many. Don't let them dominate "Top risks" or "Themes" just because several personas mentioned them; rank by impact on design, adoption, delivery and risk first. Cost appears under Top risks only if a persona marked it a Blocker, and cost alone should not drive the Verdict.

**Verdict rule** (apply mechanically, don't judge by feel):
- **Not ready:** at least one Blocker from a persona with High relevance that is not an `Assumption:` finding.
- **Ready with fixes:** no qualifying Blockers, but at least one Blocker from a Medium/Low-relevance persona, or any Concern from a High-relevance persona.
- **Ready to send:** anything else.

**Assumption findings:** keep the `Assumption:` label wherever a finding appears in the report. A finding that is only an assumption never counts toward the Verdict and never appears in Top risks; list it under "Check before sending" instead. Merge duplicates, and credit every persona that raised a point. This is simulated feedback, not customer statements; say so in the footer.

```
# Customer Review Board — <document name>
Customer: <slug> · Type: <doc type> · Audience: <audience> · Tone: <tone> · Panel: <all|auto|custom>, <R> run, <N> gave feedback, <M> no feedback, <S> skipped
Blockers: <count> · Concerns: <count> · Suggestions: <count>

## Verdict
<Ready to send | Ready with fixes | Not ready> — <one sentence why, naming the finding(s) that set the verdict>

## Top risks (max 5)
1. [Blocker/Concern] <issue> (<section ref>) — raised by <personas>
   → What would close it: <consolidated>

## Themes (raised independently by 2+ personas)
- <theme> — <personas> — <section refs>

## Where the stakeholders disagree
- <persona A> wants <X>; <persona B> wants <Y>. <Why this matters for the meeting.>

## Questions you'll likely get in the meeting
**Executive Sponsor:** …
**Platform Owner:** …
(Only personas with questions. Dedupe across personas, keeping the one most likely to ask.)

## What's missing
- <expected content that isn't there> — <personas>

## Check before sending (assumption-based)
- Assumption: <what the persona assumed> → <the finding if the assumption holds> — <personas>
(Omit this section if there are none.)

## Persona detail
### <Persona> — Relevance: <H/M/L>
> <gut reaction>
- [Severity] (<ref>) <finding> → <what would satisfy>
…(repeat for each persona with feedback, ordered High → Low relevance)

**No feedback (outside their area):** <persona — reason>, <persona — reason>, …
**Skipped by panel selection:** <persona — reason>, … (omit when `--panel all`)

## What landed well
- <item> — <personas>

---
Simulated feedback from generic stakeholder roles, informed by customer context from: <list of wiki pages used>.
```

### 5. Wrap up

- Delete `.claude/tmp/crb/<run-id>/`.
- End by offering, in one line: "Want this saved as a report in the customer's folder?" If the user says yes, save it per the Wiki map (report file, customer index line, log entry), following the wiki's frontmatter and `[[wikilink]]` conventions. Saving the report is not editing the deliverable. The deliverable is still never touched.
- Do not offer to revise the deliverable unless the user asks. If they do, that is separate work outside this skill.

## Notes

- Persona files are meant to be tuned. If the user says a persona "isn't how real customers think", edit that persona file, not this skill.
- To add a persona, drop a new file into `personas/` using the same structure. With `--panel all` the skill runs every file in that folder.
- The reviewers' Read/Glob/Grep tools are not path-restricted. Isolation depends on the agent's rule to read only the three given paths, so never put another customer's content in the brief or pass its paths.
