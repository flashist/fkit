# Review — 0548

Task: ai-agents/tasks/done/0548-set-the-project-owner-communication-language-from-the-lead/brief.md
File(s) under review: CHANGELOG.md, codex/README.md, codex/fkit.mjs, codex/hook.mjs, codex/materialize.mjs, codex/owner-language.mjs, codex/owner-question.mjs, codex/server.mjs, codex/skills/fkit-language/SKILL.md, install.sh, test/codex-runtime.test.js
Status: closed-out
Coverage: both reviewers measured — Codex CLI 0.177.4, Astra exit 0. Both ran `node codex/hook.mjs lead stop` with JSON stdin. Sol matched 292 direct Stop expectations and Astra matched 685. Both compared the shipped hook with round 9 and HEAD.

## Reviewer findings

**Round 1 decision: ⚠️ Changes requested — 4 defects (none blocking)**

| # | Round | Sev | Location | Claim |
|---|-------|-----|----------|-------|
| R1 | 1 | low | `codex/fkit.mjs:385` (`sandbox`), `codex/claude.mjs:11` (`Read,Glob,Grep`) | CORRECT · Defect · The shared launcher's Claude adversarial preview now reports generic Claude permissions. HEAD and the isolated Verify comparison report `read tools only; reasoning-only`. Restore that exact preview branch. |
| R2 | 1 | medium | `codex/hook.mjs:15` (fence matcher), `codex/hook.mjs:22` (`line.startsWith('>')`) | CORRECT · Defect · The Stop hook accepts a localized footer inside a fenced example in a Markdown list item and an English footer on a lazy blockquote continuation. Account for those Markdown containers before treating footer or question lines as live text. |
| R3 | 1 | low | `codex/owner-question.mjs:63` (`args.explanation ?? labels.explanation`), `codex/owner-question.mjs:94` (`choice === explanation`) | CORRECT · Defect · A third-language decision form can omit the explanation binding and report a displayed explanation choice as `answered: true`. Require the explicit binding before sending options in those locales. |
| R4 | 1 | low | `codex/owner-language.mjs:17` (`words`), `codex/owner-language.mjs:132` (`this.current = undefined`) | CORRECT · Defect · The language-name validator rejects `K’iche’` and `K'iche'` on save and the owner must reopen the question. Accept a terminal orthographic apostrophe while retaining the length and character checks. |
| R5 | 2 | medium | `codex/hook.mjs:25` (`line.startsWith(fence)`) | CORRECT · Defect · Both reviewers observed that four spaces before a closing fence token end the fence early and let an example footer satisfy Stop. Check the closer indentation relative to the fence container. |
| R6 | 2 | medium | `codex/hook.mjs:37` (`quoted =`), `codex/hook.mjs:39` (`if (quote \|\| quoted) continue`) | CORRECT · Defect · Both reviewers observed that an outside question after quoted fenced code skips the form gate. A quoted Setext heading also hides the outside question. Restrict lazy continuation to a quoted paragraph. |
| R7 | 2 | low | `codex/hook.mjs:23` (`listIndent = 0`) | CORRECT · Defect · Both reviewers observed that leaving a child item forgets the enclosing list. Stop then treats a fence in the parent as a root fence and hides the outside question and footer. Retain the parent indentation when dedenting. |
| R8 | 3 | medium | `codex/hook.mjs:25` (`paragraphText`), `codex/hook.mjs:64` (`quotedParagraph`) | CORRECT · Defect · A quoted HTML block or link reference definition is classified as a quoted paragraph. The following unquoted `Proceed?` is skipped, so a live footer lets Stop finish without requiring the owner form. Raised by both. |
| R9 | 3 | medium | `codex/hook.mjs:21` (`item`), `codex/hook.mjs:38` (`item.exec(body)`) | CORRECT · Defect · An ordered marker starting at 2 cannot interrupt a running paragraph. Opening a list there reverses the role of the next fence line and lets an example footer satisfy Stop. Raised by Astra and reproduced by the primary. |
| R10 | 3 | low | `codex/hook.mjs:87` (`raw.trim()`), `codex/hook.mjs:89` (`heading`) | CORRECT · Defect · Trimming away indentation lets a localized footer marker or its adjacent heading inside an indented code block satisfy Stop. Raised by Astra and reproduced by the primary. |
| R11 | 4 | medium | `codex/hook.mjs:125` (`depth < containers.length`), `codex/hook.mjs:130` (`paragraph = false`) | CORRECT · Defect · Leaving a list prefix on a valid lazy paragraph continuation drops the list. A following ordered sibling item loses its fence opener, the closer opens a fence, and a real question after it bypasses the owner form. Raised by Astra and reproduced by the primary. |
| R12 | 4 | medium | `codex/hook.mjs:156` (`if (quoted && html ...)`), `codex/hook.mjs:127` (`containers.includes('>')`) | CORRECT · Defect · A `>` inside an ordinary multiline HTML comment starts a false quote. Stop skips the real question following the closed comment and allows the turn with either live footer. Raised by Astra and reproduced by the primary. |
| R13 | 4 | low | `codex/hook.mjs:162` (`raw.trim()`), `codex/hook.mjs:166` (`english`) | CORRECT · Defect · Stop rejects a real English heading rendered inside a list item, such as `- ## What's next?`, and treats it as an owner question. Raised by Astra and reproduced by the primary. |
| R14 | 5 | medium | `codex/hook.mjs:149` (`htmlEnd.test(body)`), `codex/hook.mjs:151` (`if (comment) continue`) | CORRECT · Defect · An owner question after the closing delimiter on the same line as a multiline comment is skipped. A live footer then lets the turn finish without the form gate. R12 fixed a question on the following line. Raised by Astra and reproduced by the primary. |
| R15 | 5 | low | `codex/hook.mjs:177` (`(?=\s\|$)`) | CORRECT · Defect · A backslash hard break immediately following the bold literal English footer makes Stop report a missing footer. The equivalent two-space hard break passes. R13 fixed list prefixes. Raised by Astra and reproduced by the primary. |
| R16 | 6 | medium | `codex/hook.mjs:166` (`inComment`), `codex/hook.mjs:193` (`body.replace(htmlComment`) | CORRECT · Defect · After a multiline comment closes, an inline code span containing `<!--` starts a false comment and hides the question on the same line. A later code span containing `-->` clears the false comment and a live footer lets Stop bypass the form. Raised by Astra and reproduced by Sol. |
| R17 | 6 | medium | `codex/hook.mjs:61` (`text.startsWith('[')`), `codex/hook.mjs:149` (`lazy`) | CORRECT · Defect · In a quoted link reference split over two lines, a valid destination such as `[slug].md` is parsed as a new label. Stop carries the quote across the following live question and allows completion without the form. Raised by Astra and reproduced by Sol. |
| R18 | 7 | medium | `codex/hook.mjs:193` (`const inline`), `codex/hook.mjs:197` (`const unpaired`), `codex/hook.mjs:202` (`htmlEnd = htmlComment`) | CORRECT · Defect · A code span opened on the previous line leaves its literal `<!--` unprotected. Stop starts a false comment, skips a standalone `Proceed?` and allows completion with either footer. HEAD and round 6 require the form. Both reviewers raised this regression in the R16 fix. |
| R19 | 7 | low | `codex/hook.mjs:213` (`(?=\s\|$)`) | CORRECT · Defect · `**What's next?**: Nothing pending.` renders the literal bold English footer and its body. Stop reports a missing footer. HEAD allows it. The same-line punctuation boundary is distinct from R15's hard break, which still passes. Raised by Sol. |
| R20 | 8 | low | `codex/hook.mjs:237` (`const english`, punctuation lookahead) | CORRECT · Defect · `**What's next?**\: Nothing pending.` renders identically to the fixed R19 footer. Shipped Stop reports a missing footer and HEAD allows it. A trailing live question still triggers the form, with an erroneous missing-footer reason. Raised by Sol. |
| R21 | 8 | low | `codex/hook.mjs:237` (`const english`, optional emphasis) | CORRECT · Defect · `## *What's next?*` and `## _What's next?_` render a live H2 with the exact English label. Shipped Stop reports a missing footer and HEAD allows both. Raised by Astra and reproduced by Sol. |
| R22 | 9 | low | `codex/hook.mjs:221` (`!htmlEnd && paragraph`), `codex/hook.mjs:160` (`const match`) | CORRECT · Defect · `## *What's next?*<!-- note -->` renders a live H2 whose entire visible label is `What's next?`. Stop reports a missing footer because the ATX heading skips inline comment handling. HEAD allows it. Plain and bold ATX controls reproduce this pre-round-9 failure. A separate live question still requires the form. Raised by Astra and reproduced by Sol. |

### Round 1 evidence

- Primary `gpt-6.2-sol` from the live session record. Fresh adverse run `3db5e4af-5319-4bb6-8492-1a258f6b1155` reported actual `gpt-6.2-astra`, exit 0, with no cancellation or truncation. R1 came from the primary and Verify. R2–R4 came from the adversarial pass and the primary reproduced them. Verified severity matches the respective reviewer severity for each finding.
- Reviewed implementation against HEAD `427b1c9`, including both untracked source files. Reviewed the exact saved plan approved at 2026-12-13 16:49:00 UTC. The computed Git blob ID was `40730c215b24b0b42d467c1a8ed090f9bbd340ab` and its SHA-256 matched the worklog. The earlier plan-review round 11 is a separate record.
- Launcher probes confirmed the interactive Codex Lead preview includes the skill and headless or consult previews omit it. Checked launch data and server authorization, storage validation and project isolation, form state, defaults and the hook protocol. Read-only probes confirmed localized labels, exact custom text, dismissal and cancellation before the second form, localized next-step headers, and the form gate for separate fullwidth and Arabic question marks. Syntax and whitespace checks passed.
- The adversarial empty `--prompt-file` candidate follows the explicit preview exclusion in `plan.md §1` (“exclude consult, `--exec` and `--prompt-file` previews”). The launch's empty-value behavior predates this change. No finding recorded for that case.
- Build's final focused suite reported 35 passed, 0 failed, 0 skipped in 113274.455083 ms, as recorded in `worklog.md § Build checks` (“Final `node --test test/codex-runtime.test.js`”). Fresh Verify coder run `9a5ef73b-58aa-4755-bd22-43cd8d513881` ran `npm test` with exit 0, 985 passed, 0 failed, 1 opt-in board benchmark skipped. Verified counts and Node's 123212.810417 ms in `/private/tmp/fkit-0548-verify.Zxd6Aqs3/npm-test.log`. The Verify tool record measured 123396 ms wall time, **3396 ms over** the 120000 ms budget. Higher load was observed during the run. The cause and idle-Mac compliance remain unverified.
- **Timing gate pending** per ADR-057 D10 and `.github/workflows/test.yml:57` (“npm test (budget, ADR-057 §D10)”). Run one wall-clock `npm test` on an idle Mac after the findings are handled, or use the timed CI result. If it still misses budget, compare with HEAD under the same conditions and target fixture time while preserving the approved coverage. The new language group took 37521 ms during the 35729 ms poll in Verify's run. The focused result alone does not clear the full-suite gate.
- **Live owner acceptance pending** in `plan.md §6` (“Live owner acceptance after implementation”). Fixture results leave actual picker/form behavior, model interpretation and acknowledgement, cross-role relays, and trusted Stop completion to that checkpoint.

**Re-litigates settled decisions (suppressed)** · None.

**Convergence call** · Address four new implementation defects, then re-review. The timing and live-owner gates remain open. No owner disposition is needed for this round.

### Round 2 evidence

**Round 2 decision: ⚠️ Changes requested — 3 defects (none blocking)**

- Primary actual model `gpt-6.2-sol` from this session’s `turn_context`. Fresh adversarial run `e28c12ec-5a5e-4d4c-bad7-82bc25507cdd` reported actual `gpt-6.2-astra`, exit 0, cancelled false, truncated false. Reviewed all 11 product files against HEAD `427b1c9`, including both untracked files. Approved plan blob `40730c215b24b0b42d467c1a8ed090f9bbd340ab` and SHA-256 matched the worklog.
- **R1.** Ran `bin/fkit <role> --runtime claude --preview` for all seven roles. Every skill list matched HEAD’s registry and the adversarial permission label was exactly `read tools only; reasoning-only`. Astra independently ran the adversarial preview and matched its three skills and label. Preview only. Also confirmed the Codex Lead picker preview includes the new skill only for the ordinary interactive launch across the tested launch modes.
- **R2.** Both piped JSON to `node codex/hook.mjs lead stop` with a project and a fresh run ID. Original list-fenced and lazy-quoted footers were rejected, including a nested-list fence. Live English and localized footers passed. Quoted questions stayed exempt, and separate `?`, `？` and `؟` questions required the form gate. These round 1 fixes pass their original cases.
- **R3.** French missing or misplaced explanation binding sent zero forms. With the exact final binding, the shipped MCP server sent one form and returned the exact label, `kind=explain` and `answered=false`. Astra’s Spanish `OwnerQuestions` probe independently measured zero forms for absent or mismatched binding and the same result for the exact final label.
- **R4.** Both terminal apostrophe spellings passed the validator. Both reviewers rejected leading and doubled apostrophes and controls, and observed that both valid spellings reached the unavailable-storage guard with one-use replay rejected. The primary also exercised save/read with an in-memory filesystem, preserving each exact spelling, active locale and mode 0600.
- **R5.** A top-level `~~~text` block with four spaces before a false `~~~` closer allowed a localized example footer. CommonMark parsed the entire input as one fence. Also reproduced with backticks and within a list. Ordinary closers still passed.
- **R6.** A quoted fence opener plus a quoted code line before unprefixed `Proceed?` and a live footer allowed the turn. CommonMark parsed the question outside the quote. HEAD required the owner-form gate on the corresponding English input. A quoted Setext heading reproduced the same regression.
- **R7.** In a parent list item, a nested item followed by a blank line then a two-space-indented `~~~text` opener caused Stop to report a missing footer after the final unindented `Proceed?` and localized footer. CommonMark ended the list and fence before that question. Removing the child item restored the expected form block.
- Syntax and Git whitespace checks passed. The separate post-fix timed `npm test` (ADR-057 D10) and the live owner acceptance in `plan.md §6` (“Live owner acceptance after implementation”) remain shipment gates. Pre-fix Verify recorded exit 0, 985 passed, 1 opt-in skip, **123,396 ms wall time against 120,000 ms**. No suite was rerun in this review.

**Re-litigates settled decisions (suppressed)** · None.

**Convergence call** · Keep the ledger in review for R5–R7. All three are distinct Stop failures under the approved §4 behavior. No owner disposition is needed.

### Round 3 evidence

**Round 3 decision: ⚠️ Changes requested — 3 defects (none blocking)**

- Primary actual model `gpt-6.2-sol` from this session's `turn_context`. Fresh read-only adversarial run `5f8d8615-e2c7-48c8-972e-01b483e7a02f` reported actual `gpt-6.2-astra`, exit 0, cancelled false, truncated false. Astra checked its runtime record and ran `node codex/hook.mjs lead stop` with JSON inputs. The three new cases exited 0 with empty output. Reviewed the 11 product files against `427b1c9`, including the two untracked files. The product diff matched the dispatched diff before this ledger update. The approved plan blob `40730c215b24b0b42d467c1a8ed090f9bbd340ab` and SHA-256 match `worklog.md § Worklog — 0548` (“Verified the saved 16,257-byte plan”).
- **R1–R4 verified preserved.** All seven Claude previews matched the HEAD skill registry and the adversarial preview showed `read tools only; reasoning-only`. Stop rejected the original list and lazy blockquote examples. The shipped MCP server in French sent zero forms for a missing or mismatched explanation binding and returned the exact bound label with `kind=explain` and `answered=false`. Both straight and curly K’iche’ spellings passed normalization. Astra also observed both form receipts reach the unavailable-storage guard and reject replay. Four invalid spelling or control variants failed the primary validator probe.
- **R5–R7 verified fixed on their reported inputs.** The primary ran 27 Stop cases through `node codex/hook.mjs lead stop` with fresh run IDs and no form marker. Root and list overindented closers left example footers fenced. Valid relative closers released live questions. A question after quoted fenced code or a quoted Setext heading required the form, while a genuinely lazy quoted paragraph stayed exempt. Dedent from a nested list kept the parent fence scoped to its item. Both reviewers reproduced the original outcomes after the fixes.
- **R8 open, medium.** With `> <pre>Example</pre>` or `> [ref]: /guide`, then an unquoted `Proceed?` and a live footer, Stop exited without a block. Local `MarkdownIt("commonmark")` placed the question outside the quote. An equivalent English input with a blank before the live footer triggered the form in HEAD. These block types are separate from the fixed R6 fence and Setext cases.
- **R9 open, medium.** `Notes\n2. ~~~\n   ~~~\nWhat's next?` was allowed. The oracle parsed the sole footer as fence contents opened by the third line. Both fence characters reproduced it. Starting at 1 or adding a blank before the `2.` made the list and its closer genuine controls. Preserve those contexts when fixing paragraph interruption.
- **R10 open, low.** `<!-- fkit-next -->\n    ## Suite` and `    <!-- fkit-next -->\n## Suite` were allowed even though the oracle parsed one of the two required lines as code in each case. A three-space heading and a heading indented relative to a list item both passed as expected.
- Runtime and test syntax, installer shell syntax and Git whitespace checks passed. `worklog.md § Process-review checks · Round 2` (“35 passed” and “177/177”) records the coder's focused suite and CommonMark comparison. Full timed Verify and `plan.md §6` (“Live owner acceptance after implementation”) remain pending. The last recorded pre-fix Verify wall time was 123,396 ms against 120,000 ms under ADR-057 D10.

**Re-litigates settled decisions (suppressed)** · None.

**Convergence call** · Keep code review open for R8–R10. The probes establish distinct unresolved Stop defects under approved §4. No owner disposition is needed.

### Round 4 evidence

**Round 4 decision: ⚠️ Changes requested — 3 defects (none blocking)**

- Primary actual `gpt-6.2-sol` from this session's `turn_context`. Fresh read-only adversarial run `747c22eb-f17b-4c0d-a1b8-6c00ee4e3f53` reported actual `gpt-6.2-astra`, exit 0, cancelled false, truncated false. Astra independently checked its `turn_context` and reported actual commands and outcomes for all three findings and controls. The 11-path product diff against `427b1c9`, including both untracked files, matched the dispatched diff. Approved `plan.md` Git blob `40730c215b24b0b42d467c1a8ed090f9bbd340ab` and SHA-256 matched the worklog.
- **R1–R10 preserved on the reported cases.** The primary ran 899 distinct JSON Stop inputs against explicit expectations and local MarkdownIt CommonMark block boundaries. **899/899 matched**, including R2 (4), R5 (48), R6 (8), R7 (4), R8 (480), R9 (168), R10 (98), quote/list controls (80) and form-punctuation controls (9). Seven extra marker and bypass controls passed with in-memory marker state. Seven Claude role previews matched the shared registry and restored permission label. The shipped MCP server rejected four invalid French form inputs before sending a form, returned `kind=explain` and `answered=false` for the exact binding, preserved typed text, and handled decline and second-stage cancellation. Both K’iche’ spellings reached the storage guard, three invalid inputs were rejected, and all five replays were rejected. Astra independently confirmed the original R1–R10 cases, including both R9 fence characters and R10 relative indentation.
- **R11 medium.** `What's next?\n\n1. Note\ncontinued\n2. ~~~\n   ~~~\nProceed?` allows completion. Adding three spaces before `continued` gives identical CommonMark output and triggers the form. HEAD's Stop hook triggers the form on both. The primary also reproduced it with backticks and the localized footer. R9's ordinary paragraph interruption cases still pass. This case begins inside an existing list.
- **R12 medium.** `<!--\n> Example\n-->\nProceed?\n\nWhat's next?` allows completion. Removing the comment's `> ` restores the form block. Both inputs place the question outside the comment, and HEAD blocks both for the form. The primary also reproduced it with Arabic question punctuation and the localized footer. R8's quoted HTML cases still pass. This case begins in an unquoted comment.
- **R13 low.** `- ## What's next?` and `1. ## What's next?` contain live headings. Current Stop outputs both missing-footer and pending-question reasons. The headings pass when taken out of the list, and HEAD accepts both list headings. Existing quote and fence exclusions still pass. Scope is the literal English footer in a live heading.
- Syntax and whitespace checks passed. The measured evidence here comes from direct hook, preview and form probes. The coder's 35 focused tests and 675 comparison inputs remain in `worklog.md § Process-review checks · Round 3` (“Final **675/675**” and “**35 passed**”). Fresh timed Verify under ADR-057 D10 and `plan.md §6` (“Live owner acceptance after implementation”) remain independent shipment gates.

**Re-litigates settled decisions (suppressed)** · None.

**Convergence call** · Keep this ledger in review for R11–R13. Each changes a required Stop outcome in approved §4. No owner disposition needed.

### Round 5 evidence

**Round 5 decision: ⚠️ Changes requested — 2 defects (none blocking)**

- Primary actual `gpt-6.2-sol` from the current session's `turn_context`. Fresh adversarial run `ce254ed5-164a-4cf1-a7d4-6c1a5d3c4336` confirmed actual `gpt-6.2-astra` in the dispatcher and its own turn record. Exit 0, cancelled false, truncated false. Astra ran 24 passing Stop controls and reported commands, inputs and outcomes for the three candidates. The 11-path product diff against `427b1c9`, including the two untracked files, matched the dispatched diff. Approved `plan.md` is 16,257 bytes, Git blob `40730c215b24b0b42d467c1a8ed090f9bbd340ab`, SHA-256 `ca300f43131c445e9b2cb611e2e4f3eb16b8e576e107845a5b5db079af605304`. It matches the approval recorded in `plan-review.md` (“Approve 0548 implementation and checks (Recommended)”).
- **R1–R13 passed on their reported cases.** The primary ran 50 Stop inputs and eight run-marker and bypass controls using in-memory marker state. Both footer protocols passed on the unquoted inputs. Separate ASCII, fullwidth and Arabic questions still required the form. R11's sibling fences and R12's comment boundaries released the following questions. R13's list headings passed and a trailing owner question still required the form. Seven shared Claude previews matched HEAD's registry, including the exact adversarial permissions label. The shipped MCP server rejected two invalid French explanation bindings before sending a form and returned the exact bound label with `kind=explain` and `answered=false`. An in-memory save/read run preserved both K’iche’ spellings and mode 0600. The invalid custom spelling and all three receipt replays were rejected.
- **R14 medium.** `<!-- Draft\n--> Proceed?\n\nWhat's next?` exited 0 with empty stdout. HEAD and the pre-R12 hook required the form. A localized footer with `--> متابعة؟` likewise completed. Moving the same question to the following line restored the form block, and text before the comment closes stayed hidden. The round 4 fix clears `htmlEnd` before skipping the entire closing line. This loses the visible suffix independently of R12's quote-prefix state.
- **R15 low.** With a literal backslash after `**What's next?**` and `Nothing pending.` on the next line, Stop reported a missing footer. HEAD allowed it. The pre-R13 hook already failed this root-level case. The equivalent two trailing spaces and the bare bold label both passed. The two hard breaks render the same bold literal footer and line break. This failure is the matcher's end boundary after the label. R13 addressed list prefixes.
- **Raw HTML quote candidate.** Current and HEAD both accepted the English text between literal HTML `<blockquote>` tags. The current hook rejected the Markdown `>` quote control. The raw HTML case does not establish a regression or a defect in the approved existing footer protocols and earns no finding row.
- Node and shell syntax and Git whitespace checks passed. Fresh timed Verify under ADR-057 D10 and `plan.md §6` (“Live owner acceptance after implementation”) remain separate. The last recorded pre-fix timed Verify took 123,396 ms against the 120,000 ms budget. This round ran targeted probes.

**Re-litigates settled decisions (suppressed)** · None.

**Convergence call** · Keep this ledger in review for R14–R15. Both are distinct §4 regressions. No owner disposition needed.

### Round 6 evidence

**Round 6 decision: ⚠️ Changes requested — 2 defects (none blocking)**

- Sol's live `turn_context` reported `gpt-6.2-sol` in session `01a273de-fc75-7e41-9bfd-5d34d1328428`. Fresh read-only dispatch `3baa7754-dde8-48fc-9293-37027a8d551b` and the worker's live `turn_context` both reported `gpt-6.2-astra` in session `01a273df-c3cf-7662-b778-47cad12ccfbf`, with no cancellation or truncation. The 11-path product diff was reviewed against HEAD `427b1c9`, including the two untracked files. The exact plan approved at 2026-12-13 16:49:00 UTC matched Git blob `40730c215b24b0b42d467c1a8ed090f9bbd340ab` and SHA-256 `ca300f43131c445e9b2cb611e2e4f3eb16b8e576e107845a5b5db079af605304`.
- **R1–R15 passed on the reported cases.** Both issued `node codex/hook.mjs lead stop <project-root> <run-id>` with JSON stdin. R14's visible `--> Proceed?` returned a form block, and quoted or hidden controls allowed completion. R15's literal bold English footer allowed completion with either hard break. Both also checked all seven Claude role previews and the French explanation binding and K’iche’ spellings. Sol drove the shipped MCP server with in-memory preference I/O. Four invalid French forms were rejected before delivery. The exact explanation label returned `kind=explain` and `answered=false`. Both K’iche’ spellings saved and read back, three invalid inputs failed and five receipt replays were rejected. Astra's recorded Stop output reported 64 cases and zero mismatches.
- **R16 medium.** For the body below, working Stop exited 0 with empty stdout. HEAD returned a form block. Replacing the first code span's text with `start` restored the form block, and both footer protocols reproduced the failure. CommonMark renders the question mark outside the inline code. The existing check for backticks at `codex/hook.mjs:189` (`const inline`) does not cover the closing-line path. Keep code span text literal in that path while retaining R14's visible suffix and hidden-comment cases.

  ```markdown
  Summary <!-- draft
  --> Use `<!--`?
  The closer is `-->`.

  What's next?
  ```

- **R17 medium.** For the body below, working Stop exited 0 with empty stdout. HEAD returned a form block. Moving `[slug].md` to the first line or using `slug.md` on the second restores the form block. CommonMark renders the split reference as a completed quoted definition and `Proceed?` as a separate unquoted paragraph. A genuinely unfinished destination, such as `[slug].md(`, keeps the lazy quoted paragraph. The pending destination takes precedence over new-label detection in the failing case.

  ```markdown
  > [page]:
  > [slug].md
  Proceed?

  What's next?
  ```

- Raw HTML `<blockquote>` behavior remains outside the approved footer protocols. Working Stop and HEAD both accept that English example. R16 and R17 each suppress a visible question ending in `?` under an existing protocol and regress from HEAD. They do not require general Markdown or HTML conformance.
- Node and shell syntax and Git whitespace checks passed. Fresh timed Verify under ADR-057 D10 and `plan.md §6` (“Live owner acceptance after implementation”) remain separate shipment gates. The last recorded pre-fix Verify wall time was 123,396 ms against 120,000 ms. This round used targeted probes.

**Re-litigates settled decisions (suppressed)** · None.

**Convergence call** · Keep `Status: in-review` for R16–R17. The original R1–R15 cases pass. Both new cases suppress the required owner form. No owner disposition needed.

### Round 7 evidence

**Round 7 decision: ⚠️ Changes requested — 2 defects (none blocking)**

- The live `turn_context` reported `gpt-6.2-sol` in session `01a273f2-5f5a-7942-b10e-77cc86b499d0`. Fresh read-only run `0e96b099-be89-492e-86cf-33639c59dd82` and its live `turn_context` reported `gpt-6.2-astra` in session `01a273f2-f701-7621-82e5-3051c808ecd0`, with cancellation and truncation both false. The dispatched and verified diffs matched for all 11 product paths against HEAD `427b1c9`, including both untracked sources. The approved plan matched Git blob `40730c215b24b0b42d467c1a8ed090f9bbd340ab` and SHA-256 `ca300f43131c445e9b2cb611e2e4f3eb16b8e576e107845a5b5db079af605304`.
- **R1–R15 preserved on their reported inputs.** Both checked all seven Claude previews against HEAD and confirmed the exact adversarial permission label. French MCP forms rejected four invalid requests before form delivery and returned the bound explanation with `kind=explain` and `answered=false`. Both K’iche’ spellings saved and read back through the shipped MCP server with in-memory preference I/O. Three invalid variants and five receipt replays failed. The Stop matrix covered each reported case and its controls, including both R15 hard breaks and the marker and bypass behavior.
- **R16–R17 fixed on their exact reported inputs.** With English or localized footers, both originals now return the form block. A comment-hidden question still passes. For R17, the same-line and bare split destination controls require the form, and the unfinished `[slug].md(` control remains quoted. Sol reconstructed the previous hook from the R6 diff and verified its Git blob `7283b34a13c9e54398f9e50451cd78570a3287f9`. Both originals returned empty stdout on that hook and require the form on HEAD with the English footer.
- **R18 medium, raised by both.** Working Stop exits 0 with empty stdout for the body below with either footer. The round 6 hook requires the form with both. HEAD requires the form with the English footer. Joining the first two lines renders the same paragraph in CommonMark and restores the form block. Replacing the literal opener with `start` restores the block. Removing `Proceed?` allows completion, and a real comment still hides its contents. This is a regression introduced by the R16 fix in ordinary prose. The original closing-line and forward-wrapped R16 controls pass. `commentTokens` scans each line fresh and `unpaired` tracks only backticks on that line, leaving a code span already open at line entry unaccounted for.

  ```markdown
  Show `the
  literal <!--` in examples.
  Proceed?
  The closer is `-->`.

  What's next?
  ```

- **R19 low, raised by Sol.** `**What's next?**: Nothing pending.` returns the missing-footer block on working Stop and the round 6 hook. HEAD exits 0 with empty stdout. CommonMark renders `<strong>What's next?</strong>` followed by the body separator. The space-separated form in `test/codex-runtime.test.js:1578` ("Nothing pending.") and R15's backslash hard break both pass. The approved §4 English literal is present. This is a distinct same-line suffix case at R15's matcher boundary. It predates round 7 and leaves the hard-break fix intact.
- Node and shell syntax and Git whitespace checks passed. ADR-057 D10 full-suite timing and `plan.md §6` ("Live owner acceptance after implementation") remain separate gates. This round ran targeted probes.

**Re-litigates settled decisions (suppressed)** · Raw HTML `<blockquote>` behavior was identical on working Stop and HEAD and falls outside the approved footer protocols and ADR-030's bounded heuristic. A nested comment-opener candidate also failed to establish a regression. Both versions required the form for the visible question.

**Convergence call** · Keep `Status: in-review` for R18–R19. R18 is an R16-fix regression on a new case. R19 is a distinct English footer regression against HEAD. Both affect approved §4. No owner disposition needed.

### Round 8 evidence

**Round 8 decision: ⚠️ Changes requested — 2 defects (none blocking)**

- Sol's live `turn_context` reported `gpt-6.2-sol` in session `01a2740a-dfc3-7ee0-8b16-ace85a97cf21`. Fresh read-only run `b955c6f8-85d2-4407-b682-08b597f6a9dc` and its live `turn_context` reported `gpt-6.2-astra`, with cancellation and truncation both false. Both evaluated the same 11 product paths against HEAD `427b1c9`, including the two untracked files. The saved approved plan matched Git blob `40730c215b24b0b42d467c1a8ed090f9bbd340ab` and SHA-256 `ca300f43131c445e9b2cb611e2e4f3eb16b8e576e107845a5b5db079af605304`.
- **R1–R17 preserved on the reported cases.** Both measured all seven Claude previews against HEAD, including the exact adversarial permission label. Both exercised the shipped MCP server with in-memory I/O. Four invalid French requests delivered zero forms. The exact binding delivered one form and returned the exact label with `kind=explain` and `answered=false`. Both K’iche’ spellings saved and read back at mode `0600`. Three invalid inputs and five replays were rejected. The direct Stop probes covered the prior quote, list, fence, reference, comment and footer cases and the run-marker/bypass behavior.
- **R16 and R18 coexist.** Both reported originals require the form with either footer, and the combined case does too. The joined-line R18 and literal `2.` paragraph controls require the form. Removing the live question or placing it inside a real comment allows completion. Sol independently reconstructed the pre-R16 and incoming hooks and checked their blob IDs against the worklog. The pre-R16 hook allowed R16 and blocked R18 for the form. The incoming hook did the reverse. HEAD required the form on both English originals.
- **R19 passes on its reported input.** The unescaped colon with body allows completion. A trailing question with the same separator gives a form-only block. Both R15 hard breaks allow completion and the literal-backslash controls still fail the footer check.
- **R20.** Local CommonMark produced identical HTML for the raw and escaped colon. The shipped hook allows the raw form and emits a missing-footer block for the escaped form. HEAD allows both. With `Proceed?` after the escaped colon, the working hook emits both reasons. An in-memory boundary probe that recognized the escaped colon gave a form-only block and kept both R15 hard breaks and backslash exclusions. Accepting any backslash instead would allow the tested `\text` and doubled-backslash negative controls.
- **R21.** Sol reproduced Astra's result for both italic styles with a following body and with a separate `Proceed?` line. HEAD allowed the body-only forms and returned a form-only block with the separate question. Both render an H2 with the exact footer label in CommonMark. Plain and bold English headings passed and the two localized ATX controls passed. A return to HEAD's substring check would recreate R2. HEAD allowed both the lazy-quoted and the list-fenced English footer controls that the working hook rejects. An in-memory matcher probe with paired emphasis and escaped colon handling matched 144 expectations, including both new cases and the prior working matrix.
- Node and shell syntax and Git whitespace checks passed. Full timed Verify under ADR-057 D10 and `plan.md §6` (“Live owner acceptance after implementation”) are separate. This round exercised targeted fixtures.

**Re-litigates settled decisions (suppressed)** · Working Stop and HEAD both allowed the raw HTML `<blockquote>` footer and both required the form for the nested opener control with a visible question. A raw HTML attribute containing a comment opener did change the question decision, but handling tag attributes lies outside the approved footer protocols and ADR-030's bounded check. A question ending in Markdown emphasis delimiters passed on both versions, consistent with the approved terminal-question-mark check.

**Convergence call** · Keep `Status: in-review` for R20–R21. R1–R19 pass on their reported inputs. Both open cases use ordinary Markdown, leave the literal English footer visible under approved §4 and regress from HEAD. The measured local matcher probe preserved the prior controls. No owner disposition needed.

### Round 9 evidence

**Round 9 decision: ⚠️ Changes requested — 1 defect (none blocking)**

- Sol's live `turn_context` reported `gpt-6.2-sol` in session `01a2741c-9cd4-7443-8f33-37aedac8ab11`. Fresh read-only `fkit_adversarial` run `41c0d87e-a048-428b-ab85-db4345a098c6` and the worker's live `turn_context` reported `gpt-6.2-astra` in session `01a2741d-a4aa-76d3-9441-fcb48d82519a`. Cancellation and truncation were both false. The approved plan matched Git blob `40730c215b24b0b42d467c1a8ed090f9bbd340ab` and SHA-256 `ca300f43131c445e9b2cb611e2e4f3eb16b8e576e107845a5b5db079af605304`. Sol reconstructed the round 8 hook from the archived diff and checked blob `47055dae1b93de6ff73f70d9bdeaba894ed50126`. The shipped hook matched blob `8171b4ae812acf2885e1411e200badbd4ad58772`. This pass reviewed the matcher and its changed process assertions. Round 8's measurements cover the earlier product paths.
- **R20–R21 pass on the reported inputs.** The shipped hook allows the escaped colon and both italic ATX headings. Same-line and separate trailing questions ending in `?`, `？` or `؟` give only the form block. The colon without an escape, plain and bold footers, both R15 hard breaks, literal and doubled backslashes, uneven emphasis, quotes and fences, localized markers, and R16/R18 individually and together produced their expected results. The focused `node --test --test-name-pattern='Codex Stop' test/codex-runtime.test.js` passed 1/1 in 3303.397583 ms with the existing `MODULE_TYPELESS_PACKAGE_JSON` warning. Syntax and Git whitespace checks passed.
- **R22 · novel ATX comment case against HEAD.** Sol made 126 comparison calls to check Astra's candidates and controls. Round 8 and round 9 give a missing-footer block for `## *What's next?*<!-- note -->`, and both reasons when a separate `Proceed?` follows. HEAD allows the footer alone and gives only the form block with the separate question. Local CommonMark renders the italic heading with the exact visible label and a hidden comment. Inserting a space before the comment or moving it to its own line makes round 9 recognize the footer. A touching comment after the plain or bold ATX label fails in both rounds, while the touching-comment bold paragraph passes. This isolates the ATX branch's comment scan from R21's emphasis pairing. R14 concerned live question text after a multiline comment closes. R22 concerns a live footer before a hidden inline comment and already existed before the round 9 delta.
- **Other candidates.** A colon inside the italic span extends the formatted label to `What's next?:`. The exact italic label followed by an external colon passes. Raw and escaped pipes touching the bold label fail together in both rounds and pass with whitespace before the pipe. The touching pipe is a new formatting example at R19's boundary. It establishes neither an R20 escape-parity failure nor a new regression in the supported syntax. No rows for those two formats.
- Timed full-suite Verify under ADR-057 D10 and `plan.md §6` (“Live owner acceptance after implementation”) remain separate. The prior full-suite Verify recorded 123,396 ms wall time against a 120,000 ms budget. This round ran targeted checks.

**Re-litigates settled decisions (suppressed)** · The arbitrary Markdown and raw HTML cases remain outside the bounded check in ADR-030. HEAD also allowed the wrapped inline-code and raw HTML quote examples. HEAD, round 8 and round 9 all allow the question lines whose raw Markdown ends in emphasis delimiters or closing ATX hashes. The verified ATX comment case above retains the exact visible footer label in a live heading.

**Convergence call** · Keep `Status: in-review` for R22. Both round 8 findings are fixed on their reported cases. R22 is a distinct §4 regression against HEAD, already present before the new matcher. No owner disposition needed.

### Round 10 evidence

**Round 10 decision: ✅ Ready to merge**

- Sol's live `turn_context` reported `gpt-6.2-sol` in session `01a2742a-33fe-7601-8113-9b48a35d5175`. Fresh read-only `fkit_adversarial` run `d0d4b699-41fb-4f03-ab88-c8ad207895c0` and the worker's live `turn_context` reported `gpt-6.2-astra` in session `01a2742b-ad2e-7a31-a55d-9977e5892ead`. Cancellation and truncation were both false. The approved plan matched blob `40730c215b24b0b42d467c1a8ed090f9bbd340ab` and SHA-256 `ca300f43131c445e9b2cb611e2e4f3eb16b8e576e107845a5b5db079af605304`. Reviewed source matched hook blob `3a11639ad7c6fef8c490b48d4008e9a54d7f22fd` and test blob `9cb2ba1d455423e7519eb3c3a9506bff7f6abcb7`. This round covers R22 and targeted regressions. The earlier measured rounds cover R1–R21.
- **R22 verified.** Plain, bold and both italic ATX labels allow completion with touching, spaced and separate comments. Live questions on the same heading line or a separate line require only the form, including `?`, `？` and `؟`. A heading inside a Markdown quote or fence still fails the footer check. Both reviewers reproduced the original missing-footer block and the two-reason block on the exact round 9 hook, blob `8171b4ae812acf2885e1411e200badbd4ad58772`. HEAD and the corrected hook allow the original and give a form-only block when followed by `Proceed?`. See `codex/hook.mjs:222` (`inlineHeading`), `:231` (`return close ? '' : span`), and `test/codex-runtime.test.js:1582` (italic label beside the comment) and `:1636` (form requirement).
- **Controls.** Sol's direct Stop run matched 292 expectations, with 124 exact round 9 and two HEAD comparison expectations. Seven additional candidate inputs were compared across all three sources. Controls included prior multiline comments, code spans, questions after a comment closes, quoted raw HTML block boundaries, localized marker adjacency, and English punctuation and hard breaks. An ATX line consisting solely of a comment no longer supplies a localized heading. The first matrix had a mismatched italic delimiter in a positive fixture. It was corrected and kept as a passing negative control. Astra matched 685 direct Stop expectations and made 63 comparison calls across shipped, round 9 and HEAD. Sol and Astra matched 16 and 11 in-memory marker and bypass controls, respectively. Sol also matched 18 RPC scenarios through `node codex/server.mjs`, covering English, Russian and French form labels, explanation, custom text, cancel/decline and unavailable forms. The marker simulation and MCP harness performed no writes. Node syntax and Git whitespace checks passed.
- Independent timed full-suite Verify under ADR-057 D10 is scheduled separately for these source bytes. Live `plan.md §6` (“Live owner acceptance after implementation”) remains unrun.

**Re-litigates settled decisions (suppressed)** · Raw HTML blockquotes and tag attributes behave as in round 9 on the measured controls. Raw HTML formatting, Markdown link-title parsing and questions whose raw lines end in ATX hashes remain outside the bounded presence check in approved §4 and ADR-030 D2/D4. Round 9 and the current hook agree on the measured cases. Quoted and fenced Markdown exclusions remain enforced.

**Convergence call** · R22 is fixed and neither pass surfaced a new §4 defect. Set the code-review ledger to `closed-out`. Timed Verify and live owner acceptance remain separate. No owner disposition needed.


## Coder response

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R1 | CORRECT | Defect | Restored `read tools only; reasoning-only` in the shared Claude adversarial preview. | ✅ done |
| R2 | CORRECT | Defect | Excluded list fences and continued quotations from both Stop checks. | ✅ done |
| R3 | CORRECT | Defect | Required the exact final explanation label before sending third-language decision forms. | ✅ done |
| R4 | CORRECT | Defect | Allowed one terminal straight or curly apostrophe in a language name. | ✅ done |
| R5 | CORRECT | Defect | Limited fence opener and closer indentation to three columns relative to their container. | ✅ done |
| R6 | CORRECT | Defect | Scoped quoted fences to their quote and restricted lazy continuation to quoted paragraphs, including the Setext boundary. | ✅ done |
| R7 | CORRECT | Defect | Retained enclosing list prefixes on dedent and ended unclosed fences on leaving their container. | ✅ done |
| R8 | CORRECT | Defect | Kept questions after quoted HTML blocks and link definitions live while preserving quoted paragraph continuations. | ✅ done |
| R9 | CORRECT | Defect | Checked paragraph interruption before opening an ordered list and its fence. | ✅ done |
| R10 | CORRECT | Defect | Rejected either localized footer line in indented code relative to its container. Preserved English footer and question checks. | ✅ done |
| R11 | CORRECT | Defect | Retained list and quote context through paragraph continuations. Respected sibling fences, completed references and empty-item boundaries. | ✅ done |
| R12 | CORRECT | Defect | Kept Markdown prefixes inside HTML blocks literal so a comment cannot extend a quote over a live question. | ✅ done |
| R13 | CORRECT | Defect | Matched English headings after list prefixes and checked trailing questions separately. | ✅ done |
| R14 | CORRECT | Defect | Checked visible text after and between comments. Kept hidden questions and fenced delimiters out of the form check. | ✅ done |
| R15 | CORRECT | Defect | Recognized backslash and two-space hard breaks consistently for live footers and questions. | ✅ done |
| R16 | CORRECT | Defect | Kept inline code and escaped openers literal in visible comment suffixes and ordinary prose. Preserved real comment boundaries and wrapped code. | ✅ done |
| R17 | CORRECT | Defect | Checked a pending reference destination before interpreting brackets as a new label. Incomplete destinations still allow quoted continuations. | ✅ done |
| R18 | CORRECT | Defect | Protected wrapped code through its matching backtick run and resumed scanning the suffix. Shared paragraph boundaries preserve R16 and real comments. | ✅ done |
| R19 | CORRECT | Defect | Accepted punctuation after the literal English heading. Preserved hard breaks, backslash exclusions and questions in the remaining text. | ✅ done |
| R20 | CORRECT | Defect | Accepted Markdown escapes of ASCII punctuation separators after the English label. Preserved literal backslash exclusions and trailing questions. | ✅ done |
| R21 | CORRECT | Defect | Matched paired emphasis around the English label after container checks. Kept plain and bold headings and rejected uneven new delimiters. | ✅ done |
| R22 | CORRECT | Defect | Reused the inline scanner for ATX headings. Removed only complete comments on that line and kept visible questions subject to the form check. | ✅ done |

## Accepted residuals (shared, do-not-re-litigate)
