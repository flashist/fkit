# 0410 — Can the records explain why long status replies are hard to read?

**2026-12-29 · Verdict — not enough evidence.** I found **0 demonstrably complete replies**
and **0 at the scale of the complaint**. One short Lead reply survives as a
two-sentence quotation in two places. The best record of a large briefing
preserves figures, with no surrounding answer. Neither lets us see what the
owner had to read before reaching a failure, caveat or next action.

## What the owner asked for

- On 2026-09-18 the owner typed “When I ask agents in terminal about providing
  me the status of the sprint/tasks” and described the difficulty “when there
  are a lot of tasks and texts”. [0404, FIRST REAL USER EVIDENCE](../../tasks/done/0404-evaluate-aiboard-as-fkits-human-readable-board-and-design-the-integration-seam/brief.md)
  is the original record. Its “405 real tasks” describes the data in a browser
  trial. It gives no task count for a particular terminal reply. The same
  complaint also appears in the 0405, 0409 and 0410 briefs and on Sprint 11.
  These five records represent one owner observation.
- The choice that day was “Make /fkit-status report hierarchically”
  ([0409, AUTHORITY](../../tasks/done/0409-make-fkit-status-report-hierarchically-counts-and-exceptions-first-detail-on-request/brief.md)).
  Producer inferred that changing agent prose might help. The owner authorized
  the investigation and the task’s lifecycle steps only. [0409, The score](../../tasks/done/0409-make-fkit-status-report-hierarchically-counts-and-exceptions-first-detail-on-request/scoring-table.md)
  calls the scripted result a “conformance failure” (1). Its “113 of 116 cells”
  with multi-sentence annotations measure the rendered board. They tell us
  nothing about how an agent introduced it.
- **Correction to the brief.** The “Output style” section in [CLAUDE.md](../../../CLAUDE.md)
  sits **inside** the managed rules, between `fkit:begin-rules` and
  `fkit:end-rules`. The [scaffold](../../../claude/scaffold/universal-rules.md)
  matches the managed rules in both that file and [AGENTS.md](../../../AGENTS.md)
  byte for byte. The marker notice says “everything outside is yours”.
  The owner still decides whether to change reporting.

## What the records preserve

| Record and anchor | What it establishes | Why it falls short |
|---|---|---|
| [0404, The measured pain that motivates this](../../tasks/done/0404-evaluate-aiboard-as-fkits-human-readable-board-and-design-the-integration-seam/brief.md) · “figures relayed from the 2026-09-16 status briefing” | A large briefing existed. “425,240 bytes” refers to dashboard output. | The table compares figures measured two days apart. We cannot recover the agent’s words, their order or how much of the board the owner saw. |
| [0568, Context](../../tasks/done/0568-give-the-owner-a-clear-action-in-the-first-reply/brief.md) · “Restore reliable owner-form delivery” and [Historical stopped run, independent replays](../../tasks/done/0568-give-the-owner-a-clear-action-in-the-first-reply/worklog.md) · “FAIL — original 0565” | Lead told the owner verification had a prerequisite and named 0566. The owner asked what to do. The fix request is dated 2026-12-27. | One delivered quotation, copied once. The brief calls it “The quoted first reply”. Neither record establishes whether anything surrounded those sentences in the turn. Even counting it as complete gives one short update. The follow-ups include paraphrase and the later replays are simulations. |
| [0074, Context](../../tasks/done/0074-remove-output-variants-from-fkit-status/brief.md) and [Sprint 2, Addendum — tasks 44 and 45](../../sprints/done/sprint-2.md) · “Board not re-rendered (delta default)” | The owner received a prompt to request the full board on 2026-07-16. | Two accounts of one instruction. “43-row board” describes what was withheld. No surrounding status or prior reply for comparison. |
| [0011](../../tasks/done/0011-add-status-skill-to-producer/brief.md) and [0034](../../tasks/done/0034-enforce-task-status-vocabulary/brief.md), Context, and [Task status vocabulary, Rules](../conventions/task-status-vocabulary.md) · “0 in progress · 14 not started” | Three copies of one unsupported tally from 2026-07-11. | The tally alone cannot establish what the producer wrote around it. |
| [0087, Context](../../tasks/done/0087-stop-agents-asserting-unchecked-repo-state/brief.md) · “this task's work does not exist” and [0022, Coder response](../../tasks/done/0022-compress-universal-rules-output-style-section/review.md) · “the brief's baseline does not reproduce” | Real claims recalled during corrections. | Neither correction contains the full reply. “Nine times” in 0087 describes repeated claims, without nine recoverable turns. |
| [0284, Decision log](../../tasks/done/0284-bound-the-update-checks-git-path-which-has-no-deadline-and-hangs/worklog.md) · “asked the driver to relay them” and [0565, Attempt 3](../../tasks/done/0565-stabilize-the-lead-board-lookup-timing-fixture/plan-review.md) · “Lead resolves listener permission before Verify” | A relay request and a reviewer's next step. | Neither preserves what Lead actually sent to the owner. |
| [Sprint 11, Addendum — task 0411](../../sprints/done/sprint-11.md) · “Close 0404, file the reader as its own task” | The owner selected an option that described progress. | A decision prompt and board addendum serve different purposes from a status reply. |
| [Six-week retrospective, Headline](2026-08-29-retro-six-weeks-and-the-two-to-one-backlog-ratio.md) · “roughly two tasks for every one it closes” and [Data model evaluation, §8.2](2026-09-18-fkit-aiboard-data-model-evaluation-for-an-external-expert.md) · “Codex's findings, complete and unedited” | A report the owner read and a preserved expert response inside a report. | The first is the document itself. The embedded response advises on migration. Neither records a status answer in chat. |

## How I looked

Snapshot on 2026-12-29, before filing, at `048ae90` plus the working tree
including the 0568 changes and 0410 release records. I screened **1,456 Markdown
files** under `ai-agents/`, outside hidden directories and the wiki. No lower
date cutoff. The earliest project commit touching that tree dates to 2026-07-07.
**Eligible reply date range — none.**

| Location | Files | Coverage |
|---|---:|---|
| `tasks/{backlog,done,cancelled}/` | 1,277 | 202, 1,032 and 43 respectively. Across states, 572 briefs, 216 worklogs, 232 review ledgers, 210 plans, 37 plan reviews and 10 other files. |
| `sprints/` | 22 | Backlog, Sprints 1–19 and two older reviews. Included 104 headings containing “Addendum”. |
| `knowledge-base/reports/` | 69 | 68 reports and their README. Searched inside embedded answers and handoffs. |
| Other project records | 88 | 86 other knowledge-base files including decisions, incidents and conventions, plus the project and task READMEs. |

I searched case-insensitively for briefing language (“status report”, “sprint
roll-up”, “what’s moving”, “статус спринта”), attribution (“told the owner”,
“Lead said”, “first reply”, “ответ агента”) and line-opening speaker labels or
footers (“What's next?”, “Что дальше?”). These overlapping searches flagged
56, 136 and 23 files respectively, **191 distinct files**. Those are search
hits, not counts of messages. I also checked across line breaks, looked for
quoted progress counts and browsed likely contexts including closes, corrections,
decision logs, sprint addenda, handoffs and full sections inside reports.
The first table gives examples of exclusions. This was a search and targeted
reading, not a line-by-line reading of every file.

I required a distinct sprint or task status reply attributable to an agent,
evidence the owner received it and enough of the turn to separate free prose
from quoted or required material and identify repeats. I compared wording
across records, ignoring line wrapping and quote prefixes, and grouped copies
by incident. I excluded owner words, templates, simulations, dashboard captures,
internal notes, unconfirmed relays and standalone documents. I used no private
transcripts, diagnostics or live forms.

[The October retro recommendation, §3.1](2026-10-20-recommendation-sprint-retro.md)
describes a sprint roll-up as “printed to the owner and then lost”. That
historical gap and replies worded differently from the search terms limit
what can be recovered. Missing records cannot establish how often a problem
occurred.

## Where the investigation stops

Three examples or fewer would be insufficient. Even more would need to show
independent, comparable long replies with enough context to separate rule
violations, hard-to-read compliant prose and bulk from quoted material.
No such series survived. A long quotation alone cannot establish that the
surrounding prose was sound.

Under 0410’s “What to build”, “say so and stop there”, verification items
3–7 are inapplicable. There is no basis for scoring against “Output style”
or the [status briefing rules](../conventions/status-report-format.md),
selecting (1), (2) or (3), or presenting a hierarchy or worked rewrite.
**No proposal. No edit to the owner's own CLAUDE.md instructions or the
managed Output style block is requested.**
