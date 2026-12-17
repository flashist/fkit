# Worklog — 0548

Plan review: ON (default). Attempt 1, final round 11. The recorded plan pass used
`gpt-6.2-sol` and `gpt-6.2-astra` with distinct models confirmed by the dispatcher.
Earlier incomplete passes remain in `plan-review.md`. Code review is separate.

Plan presented 2026-12-13 09:36:26 UTC. Owner decision “Approve 0548 implementation and checks (Recommended)”
via live Lead `fkit_ask_owner` (AskUserQuestion), 2026-12-13 16:49:00 UTC.
Build relies on the Lead's approval relay under ADR-055. Verified the saved 16,257-byte
plan against the relayed Git blob `40730c215b24b0b42d467c1a8ed090f9bbd340ab`
and SHA-256 `ca300f43131c445e9b2cb611e2e4f3eb16b8e576e107845a5b5db079af605304`.

## Build

- Added `codex/owner-language.mjs` and `codex/skills/fkit-language/SKILL.md`.
  The interactive root Codex Lead can read, ask, explain, dismiss and save.
  Project storage uses the existing containment and atomic replacement helpers.
- Updated `codex/materialize.mjs`, `codex/fkit.mjs` and `codex/server.mjs` for
  ownership, preview, launch snapshots and owner-facing handoffs. Updated
  `codex/owner-question.mjs` for localized form fields and cancellation through
  both stages. Updated `codex/hook.mjs` for the localized footer and question gate.
- Extended `install.sh` package checks, `codex/README.md`, `CHANGELOG.md` and the
  existing `test/codex-runtime.test.js` contract suite.
- Owner-attended acceptance remains pending. Build used disposable projects, isolated
  install paths, a CLI double, real MCP processes with fixture replies and the Stop script.
  These checks cannot establish what an actual owner saw or how the model interprets replies.

## Decision log

- Kept explicit setup and the selected interactive Codex Lead separate from shared scaffold refresh.
  This allows the existing role registry and collision checks to protect the new skill without
  inspecting its project path on Claude launches.
- Used separate one-use form receipts and chat tokens. The form candidate comes only from
  the accepted choice map or exact custom text. Dismissal consumes authority, explanation
  exchanges a custom receipt for a chat token, and a save consumes its evidence before writing.
  The Lead decides whether custom text names one language and whether a chat choice is fresh.
- Captured one language per Codex launch for the prompt, greeting and server. A successful
  Lead save updates that session's forms. Other sessions retain their own launch state.
- Chose a maximum of 80 UTF-16 code units for names and tags, 120 for each custom field
  label and 4 KiB for the preference file. Used a standalone marker immediately above
  a bold or Markdown heading so separate question lines still require a form.
- The serial focused file exceeded two minutes. Scheduled the isolated language and
  setup checks during the slow consult's existing 30-second wait. The two groups have
  separate projects. Kept the timeout, poll assertions and timeline checks unchanged.

### Process-review · Round 1

Lead relayed “Approve 0548 implementation and checks (Recommended)” via live
`fkit_ask_owner` (AskUserQuestion) at 2026-12-13 16:49:00 UTC. This worker relies
on that relay under ADR-032 A2 and ADR-055. The supplied plan matches the saved
16,257-byte blob recorded above. Reviewer run `e0dfdf91-008a-4290-922e-cac64dab7b8e`.
No prior coder rows or accepted residuals. No matching settled tradeoff in the ADRs.
ADR-030 accepts a heuristic for questions. Plan §4 explicitly excludes quoted and
fenced material from both checks. No review oscillation or suppression.

- **R1 · CORRECT · low.** The shared preview returned generic permissions for
  Claude's adversarial reviewer. Restored HEAD's exact `read tools only; reasoning-only`
  branch at `codex/fkit.mjs:385` (`sandbox`). Mechanical preservation under §§1, 3, 5.
  The adapter already restricts tools at `codex/claude.mjs:11` (`Read,Glob,Grep`).
  Only the preview was wrong. No Claude launch, adapter change or new Claude test.
- **R2 · CORRECT · medium.** Stop accepted a list-fenced localized footer and an
  English footer continuing a quoted paragraph. It also flagged quoted questions.
  Localized §4 repair in `codex/hook.mjs:17` (`turnContent`). Both checks use the
  same list indentation, fence and quote state. Extra probes caught tab indentation
  and an inline backtick span hiding a real question in the first draft. Counted
  Markdown columns and excluded inline spans from fence openers. Kept the run,
  invocation and ship-loop checks intact.
- **R3 · CORRECT · medium.** An ordinary French decision with no binding sent a
  form and reported the explanation as `answered: true`. I rate the incorrect
  decision signal medium because other owner decisions use this transport. The
  language picker already supplies the binding. A single guard before delivery in
  `codex/owner-question.mjs:64` (`options.length && !explanation`) enforces §4.
  The existing final-option equality check and verbatim result stay intact.
- **R4 · CORRECT · low.** Both spellings of K’iche’ failed validation after
  consumption of the one-use choice. Localized §2 repair in
  `codex/owner-language.mjs:17` (`words`) permits one final straight or curly
  apostrophe. Preserved length, character, control, tag and one-use checks.
- **Obvious-winner calls.** None beyond these verified, localized in-plan repairs
  and their §5 regression assertions in `test/codex-runtime.test.js`. No test
  scheduling, timeouts, checks or budget changed. A single overrun with high load
  does not establish a slowdown attributable to this change.

### Process-review · Round 2

Lead relayed “Approve 0548 implementation and checks (Recommended)” via live
`fkit_ask_owner` (AskUserQuestion) at 2026-12-13 16:49:00 UTC. This Process-review
worker relies on that declaration under ADR-055. The saved plan still matches
the approved blob and SHA-256 above. Only R5–R7 lacked coder rows. No accepted
residual or ADR settles them. ADR-030's question heuristic still applies.
Plan §4 requires the two footer protocols and real questions to remain visible
outside quotes and fences. The three local fixes preserve R2's exclusions.

- **R5 · CORRECT · medium.** The hook allowed a footer after a four-space
  false closer at the root and inside a list. HEAD also accepted the English
  examples. Bounded both delimiters to three columns after container prefixes,
  with tabs expanded from the original column. Kept the fence character,
  minimum length and trailing whitespace checks at `codex/hook.mjs:70`
  (`closer`). This directly enforces §4 for example text.
- **R6 · CORRECT · medium.** A quoted fence with a code line and a quoted
  Setext heading each hid an unprefixed question. With the localized footer
  Stop allowed the turn. HEAD required the form on equivalent English input.
  Scoped fences to their quote, tracked paragraph continuation and checked
  Setext underlines before list markers at `codex/hook.mjs:75`
  (`quotedParagraph`). This restores §4's form check without exposing
  continued quotations. A single dash under a title also takes precedence
  over an empty list item.
- **R7 · CORRECT · low.** Dedenting from a child erased the parent item's
  indentation. The parent's open fence then hid both a question and its live
  footer. The same input without the child correctly required the form.
  Retained matching parent prefixes at `codex/hook.mjs:65`
  (`containers.length = depth`). Empty items use one column after the marker.
  This local §4 correction ends a fence only when leaving its container or
  matching its closer. The English case again agrees with HEAD.
- **Obvious-winner calls.** None beyond these verified, localized §4 fixes
  and §5 assertions in the existing Stop test. No test scheduling, thresholds,
  run markers, ship-loop logic or model settings changed.

### Process-review · Round 3

Lead relayed “Approve 0548 implementation and checks (Recommended)” via live
`fkit_ask_owner` (AskUserQuestion) at 2026-12-13 16:49:00 UTC. This Process-review
worker relies on that declaration under ADR-055. The saved plan matches the
approved blob and SHA-256 above. Only R8–R10 lacked coder rows. No accepted
residual or ADR settles these cases. ADR-030 keeps the question check heuristic.
Each failure changes a required §4 outcome. No oscillation or frontier change.

- **R8 · CORRECT · medium.** A live `Proceed?` after quoted HTML or a link
  reference definition bypassed the form. HEAD required it with an English
  footer. In `codex/hook.mjs:30` (`htmlBlockEnd`) and `:55` (`referenceLine`),
  distinguish these blocks from paragraphs, including continuation lines.
  Only paragraphs can extend a quote without another prefix. This local §4
  correction preserves the R2 and R6 exclusions for genuinely quoted prose.
- **R9 · CORRECT · medium.** After `Notes`, treating `2.` as a list made a
  fence opener look like a closer and counted the example footer. Tracked
  paragraph context at `codex/hook.mjs:101` (`paragraph && containers.length === depth`).
  Only nonempty items can interrupt prose and ordered interruptions start
  at one. A blank or a new container still permits other starting numbers.
  This §4 fix keeps fenced questions and footers out of both checks.
- **R10 · CORRECT · low.** Either localized line embedded in indented code
  satisfied Stop. At `codex/hook.mjs:152` (`indented`), check indentation
  after list prefixes and before trimming. Apply this only to the localized
  protocol at `:163` (`!indented`) and `:165` (`adjacent && !indented`).
  The literal English footer and real question lines keep their §4 behavior.
- **Reuse check.** No suitable parser ships in the Codex tree. The browser
  renderer at `vendor/aiboard/index.html:170` (`function md`) and the Claude
  hook at `claude/turn-completion-hook.sh:78` (`infence`) lack these block
  boundaries. Kept the existing Stop scan and extended the existing §5
  process test. No new dependencies or additional obvious-winner calls.

### Process-review · Round 4

Lead relayed “Approve 0548 implementation and checks (Recommended)” via live
`fkit_ask_owner` (AskUserQuestion) at 2026-12-13 16:49:00 UTC. This Process-review
worker relies on that declaration under ADR-055. The saved plan matches the
approved blob and SHA-256 above. Only R11–R13 lacked responses. No accepted
residual or ADR settles these failures. ADR-030 permits a heuristic, but each
reported input changes a required §4 decision. All three fixes are local to
the Stop scanner and its existing §5 process test. No oscillation or scope change.

- **R11 · CORRECT · medium.** The unindented continuation of `1. Note`
  discarded the list. The next sibling's closing delimiter then hid a real
  question. HEAD `427b1c9` required the form for tildes but missed the backtick
  variant too. At `codex/hook.mjs:132` (`const lazy`), keep the enclosing
  item or quote during continued prose. A sibling starts a new block, while
  R9's interruption rule still applies within a paragraph. A lazy line in a
  list remains eligible for the form check unless quoted.
- **R11 controls · obvious local corrections.** The same continuation check
  must let an unprefixed destination finish a quoted reference. Skipping that
  line hid the next question. Conversely, retaining an empty item across a
  second blank line treated a root fence as list content and exposed its
  example footer. Both reproduced before this round. Reused `referenceLine`
  for continued text and ended only the empty item at `codex/hook.mjs:129`
  (`emptyItem && depth === containers.length`). The paired inputs with and
  without the prefix or blank establish the boundary without changing policy.
- **R12 · CORRECT · medium.** A quote marker inside a multiline HTML comment
  hid the question after the comment. HEAD required the form. At
  `codex/hook.mjs:147` (`if (htmlEnd)`), honor HTML boundaries in the same
  container whether quoted or unquoted. Comment text is hidden. Prefixes in
  other HTML blocks stay literal, leaving visible text eligible. The standalone
  one-line protocol marker is still checked on the original line.
- **R13 · CORRECT · low.** The hook demanded both a footer and a form for
  English headings in bulleted and numbered items. HEAD accepted both.
  At `codex/hook.mjs:174` (`body.trim()`), check the heading after removing
  matched container prefixes and excluding quotes and fences. Check the
  remaining text for a separate question. This restores a valid turn close
  without weakening the form check.
- Extended `test/codex-runtime.test.js:1561` (`Codex Stop`) with the reported
  cases and controls. No new test file, dependency, renderer or other autonomous
  choice. No change to run markers, bypasses or test scheduling.

### Process-review · Round 5

Lead relayed “Approve 0548 implementation and checks (Recommended)” via live
`fkit_ask_owner` (AskUserQuestion) at 2026-12-13 16:49:00 UTC. This Process-review
worker relies on that declaration under ADR-055. The saved plan matches the
approved blob and SHA-256 above. Only R14–R15 lacked responses. No accepted
residual or ADR settles either defect. ADR-030 permits a heuristic. The two
reported cases change required §4 outcomes and both have local fixes in the
Stop scanner and the existing §5 process test.

- **R14 · CORRECT · medium.** HEAD `427b1c9` required the form for a live
  `Proceed?` immediately after `-->`. The pre-round hook skipped that entire
  line. At `codex/hook.mjs:167` (`body.indexOf('-->')`), keep only the suffix
  on leaving a comment. The same visible-text check handles one or more
  comments and keeps quote and fence exclusions. A marker inside a comment
  cannot become the standalone localized marker.
- **R14 controls · obvious local correction.** A question hidden in a paired
  comment after ordinary prose incorrectly required a form. A visible question
  before a trailing comment escaped it. Reproduced both. At
  `codex/hook.mjs:104` (`commentClosesInParagraph`) and `:189` (`const inline`),
  apply the same delimiter rule to clear pairs in plain prose. An unmatched
  inline opener cannot consume the next question or the footer. A probe
  caught a second unfinished opener after a paired comment during development.
  Each new inline opener now needs its own closer. Kept the conservative
  handling of code examples and escapes. No new HTML tags or dependency.
- **R14 fence control · obvious local correction.** In a nested list, looking
  for the inline closer on raw lines mistakenly used a `-->` inside a fence.
  The pre-round hook required the form for the question before that fence.
  The temporary comparison caught the difference with all three question
  marks and both footers. Reused the existing container prefix logic in
  `codex/hook.mjs:91` (`containerContent`) for both scans. This preserves the
  §4 fence boundary without introducing a second indentation rule.
- **R15 · CORRECT · low.** HEAD allowed the bold English footer with either
  hard break. The pre-round hook demanded a footer for the backslash variant.
  At `codex/hook.mjs:202` (`const hardBreak`), normalize the line ending for
  both heading and question checks after container and raw marker checks.
  Two spaces and a backslash before the next line now agree. A literal
  backslash within text, a doubled one or one at EOF stays distinguishable.
  Applying the same boundary to a localized bold heading and a separate
  question is the obvious §4 choice. Neither should depend on break spelling.
- Extended `test/codex-runtime.test.js:1561` (`Codex Stop`) in place. No other
  autonomous decisions. Prior response rows, run markers, form availability
  and ship-loop handling stay intact.

### Process-review · Round 6

Lead relayed “Approve 0548 implementation and checks (Recommended)” via live
`fkit_ask_owner` (AskUserQuestion) at 2026-12-13 16:49:00 UTC. This Process-review
worker relies on that declaration under ADR-055. The saved plan matched the
approved blob and SHA-256 above. Only R16–R17 lacked responses. No accepted
residual or ADR settles either regression. ADR-030 allows a heuristic, but both
examples hide a visible question covered by §4. Both fixes stay local to Stop
and the existing §5 process test. No change to marker handling or bypasses.

- **R16 · CORRECT · medium.** The comment scan treated a literal opener
  inside inline code after a closing delimiter as another comment. It then
  dropped the question. At `codex/hook.mjs:32` (`commentTokens`) and
  `:198` (`body.replace`), use the same scan for ordinary prose and visible
  suffixes. Preserve escaped openers and matching backtick runs. A real
  comment before or after code still hides its contents. This restores
  the form check while keeping R12 and R14 intact.
- **R16 controls · obvious local correction.** A first pass that recognized
  only same-line spans hid a visible question when the closing backticks
  wrapped onto the next line. The pre-round hook caught the plain prose
  variant. At `codex/hook.mjs:112` (`unpaired.length`), reuse the existing
  paragraph boundary check for a matching run before allowing a multiline
  comment to hide text. This protects the same literal opener across a line
  break without treating every backtick on the line as a reason to ignore
  genuine comments.
- **R17 · CORRECT · medium.** After a quoted `[page]:`, the hook mistook
  `[slug].md` for a fresh label and extended the quote over the next question.
  At `codex/hook.mjs:63` (`!pending?.destination`), let the existing destination
  and title checks handle that line first. A completed reference releases the
  question. Unbalanced parentheses or extra prose leave it quoted. This
  resolves R17 without changing R8 or R11's paragraph and container rules.
- Extended `test/codex-runtime.test.js:1561` (`Codex Stop`) in place. No other
  autonomous decisions, new dependencies, test files or renderer.

### Process-review · Round 7

Lead relayed “Approve 0548 implementation and checks (Recommended)” via live
`fkit_ask_owner` (AskUserQuestion) at 2026-12-13 16:49:00 UTC. This worker
relies on the ADR-055 declaration. The saved plan matched the approved blob
and SHA-256 above. Only R18 and R19 lacked responses. No accepted residual
or ADR settles either. ADR-030 permits a bounded presence check. Both
reports change required outcomes under §4. The raw HTML and nested opener
observations in the review remain outside these two findings.

- **R18 · CORRECT · medium.** A visible question bypassed the form when
  the preceding code span wrapped before a literal comment opener. The R16
  fix started scanning ordinary prose but forgot earlier lines. Reverting
  it would hide R16's question again. The comparison below establishes a
  joint fix without that tradeoff. Flagged the earlier unattended regression
  to Lead under ADR-055's Decision 5 re-raise condition. No policy change.
  At `codex/hook.mjs:123` (`wrappedCodeEnd`) and `:215` (`const start`),
  protect a wrapped span only through an equal-length closing run in the
  same paragraph. Scan its suffix normally. The same local correction
  handles ordinary text and text after a comment. A real comment still
  hides its contents. No second parser or new dependency.
- **R18 control · obvious local correction.** The first pass missed a
  wrapped line beginning with `2.`. The pre-round hook also missed it.
  The paragraph continued under R9's rule, while the lookahead treated
  every numbered line as a new item. At `codex/hook.mjs:107` (`listMarker`)
  and `:114` (`paragraphContinuation`), reuse the existing list interruption
  and Setext heading rules. Actual list siblings, quotes, fences and blank
  lines remain boundaries. This keeps R9 and R11 intact.
- **R19 · CORRECT · low.** The hook blocked a valid English close when a
  colon separated the heading from its body. At `codex/hook.mjs:237`
  (`const english`), accept punctuation at that boundary without consuming
  the suffix. Exclude literal backslashes and emphasis delimiters so the
  existing R15 negative cases stay invalid. Check trailing questions as
  before. This restores English compatibility under §4 without changing
  localized headings.
- Extended `test/codex-runtime.test.js:1561` (`Codex Stop`) in place under
  §5. Both verified fixes are local to the shared scanner and its process
  checks. No other unattended choices, new files in the suite or change to
  run markers, form availability or bypasses.

### Process-review · Round 8

Lead relayed “Approve 0548 implementation and checks (Recommended)” via live
`fkit_ask_owner` (AskUserQuestion) at 2026-12-13 16:49:00 UTC. This worker
relies on that declaration under ADR-055. The saved plan matched the approved
blob and SHA-256 above. Only R20 and R21 lacked responses. No accepted residual
or ADR settles either. ADR-030 treats an erroneous block as a defect. Both
cause an extra Stop correction on interactive turns with a valid English close.
The form gate still catches real questions, so both are low severity.

- **R20 · CORRECT · low.** The punctuation check saw a literal backslash
  before the colon. At `codex/hook.mjs:160` (`const match` in `englishFooter`),
  accept a single Markdown escape only before an ASCII separator already
  recognized by R19. Leave that separator in the suffix for the question
  check. This local §4 change preserves R15's invalid backslash cases.
- **R21 · CORRECT · low.** The old matcher missed the single asterisk and
  underscore forms. In the same helper, accept matching emphasis around
  the exact label, bounded to three marks per side for combined strong and
  italic text. Keep the prior plain and bold boundaries, including a bold
  body. The call at `codex/hook.mjs:246` (`englishFooter(line)`) stays
  after quote, fence, comment and localized marker handling.
- **R21 control · obvious local correction.** The first pass paired a
  single marker inside independently optional bold delimiters. That also
  accepted `## *What's next?***`. Require the new combinations to close in
  reverse order. This excludes stray markers without dropping existing
  headings. Both fixes and controls stay within the approved §4 matcher
  and §5 process test at `test/codex-runtime.test.js:1561` (`Codex Stop`).
  No regression or oscillation found on the controls below.

### Process-review · Round 9

Lead relayed “Approve 0548 implementation and checks (Recommended)” via live
`fkit_ask_owner` (AskUserQuestion) at 2026-12-13 16:49:00 UTC. This worker
relies on the ADR-055 declaration. The saved plan matched the approved
blob and SHA-256 above. Only R22 lacked a response. No accepted residual
or ADR settles it. ADR-030 treats an erroneous Stop block as a defect.

- **R22 · CORRECT · low.** The incoming hook blocked a valid English close
  when a comment touched a heading starting with `#`. It still caught a
  separate question. The plain and bold cases also failed, independently
  of R21's new emphasis support. This is a §4 regression against HEAD.
- **Regression and oscillation check before editing.** The in-memory fix
  preserved all 305 prior controls and passed 444 heading cases. R2 and
  R5–R11 still exclude quoted and fenced examples and respect list padding.
  R12, R14, R16 and R18 keep visible suffixes and wrapped code distinct
  from comments. R13, R15 and R19–R21 keep their footer boundaries. No
  prior defect needs to return. Act under standing approval.
- **Local fix.** At `codex/hook.mjs:222` (`inlineHeading`) and `:231`
  (`return close ? '' : span`), reuse the existing ATX pattern and comment
  scanner before both footer and question checks. A heading ends on its
  own line. Only complete comments disappear. An unmatched opener or
  backtick cannot hide the next line. No change to paragraph lookahead,
  English matching, raw HTML rules or run markers. Extended the existing
  §5 process test at `test/codex-runtime.test.js:1561` (`Codex Stop`).
  No other autonomous decisions.

## Build checks

- Early selected runs exposed fixture assumptions. The macOS temporary directory has
  a `/var` alias for `/private/var`. An installation under the alias returned exit 0
  without running setup. The existing launcher compares the resolved argument to the
  physical module path. Used the physical install and picker paths for the fixtures.
  The pre-existing entry check is unchanged. A role-specific greeting said “Greet
  them” and the first assertion expected “Greet the owner”. Kept the greeting intent
  check and verified the language. Escaped U+2028 on the JSON wire so the line reader
  passes it to the language validator. All affected scenarios passed on rerun.
- Initial `node --test test/codex-runtime.test.js` in the sandbox took 133.072 s.
  34 passed, 0 failed, 1 skipped because the sandbox hides the macOS boot-session
  identity. The unrestricted run took 141.025 s with 35 passed, 0 failed, 0 skipped.
  Both runs preceded the scheduling adjustment. Node reported its existing
  `MODULE_TYPELESS_PACKAGE_JSON` warning for the test file.
- Final `node --test test/codex-runtime.test.js` outside the sandbox exited 0.
  35 passed, 0 failed, 0 cancelled, 0 skipped in 113274.455083 ms. The 11 language
  and setup checks completed in 24823.980417 ms during the poll. This measures the
  focused file only. The full suite's two-minute budget remains to be checked.
- Passed `node --check` on the six changed runtime modules and the test file,
  `sh -n install.sh`, `git diff --check`, `git diff --cached --check` and
  whitespace checks for the new files. Verified the main project preference
  remained absent, model settings retained the original digest and the approved
  plan retained its exact digest. Left the driver's records and statuses untouched.
- Per Lead's split, fresh Verify runs `npm test` and comprehensive checks. Independent
  code Review and plan §6 live acceptance with the owner remain pending. No release
  or prove-red lane applies, and there is no separate module build or lint command.
  No global installation, Claude launch, wiki edit, move, commit or push.

## Process-review checks · Round 1

- **Full-suite budget still open.** Before these fixes, fresh Verify run
  `9a5ef73b-58aa-4755-bd22-43cd8d513881` ran `npm test`, exit 0. Checked its
  log for 985 passed, 0 failed, 1 opt-in board benchmark skip and Node duration
  123212.810417 ms. Verify recorded **123396 ms wall time, 3396 ms over the
  120000 ms budget** (ADR-057 D10), with high load observed. Cause unknown.
  The language group took 37521.321083 ms and the poll took 35729.055 ms.
  The driver still needs fresh timed full-suite verification on an idle Mac
  or timed CI after these fixes. This worker ran the focused file as requested.
- Direct probes reproduced R1–R4 before editing. Afterward all seven shared
  launcher Claude previews preserved role restrictions and skill lists. No
  Claude process ran. Passed 22 extra Stop examples. A French decision with
  no binding delivered zero forms. With the binding the exact label returned
  with `kind: explain` and `answered: false`. Both K’iche’ spellings survived
  save and read. Leading, doubled and control-bearing variants were rejected.
- `node --test test/codex-runtime.test.js` outside the sandbox, exit 0. First
  pass 35 passed, 0 failed, 0 skipped in 106673.477125 ms. Final rerun including
  the tab and inline code checks 35 passed, 0 failed, 0 cancelled, 0 skipped in
  **105495.303 ms**. The language group took 21717.916208 ms during the
  31874.535834 ms poll. The sandbox denies the boot-session lookup. Both runs
  included that check and emitted the existing `MODULE_TYPELESS_PACKAGE_JSON`
  warning. Focused runs cannot establish idle full-suite compliance.
- Passed `node --check` on six runtime modules and the test file, `sh -n install.sh`,
  both Git whitespace checks and direct whitespace checks on the new source,
  skill and task records touched here. No release or prove-red paths apply.
  No separate module build or lint command.
- Main project `.fkit/model-settings.json` SHA-256 on entry and after checks
  `71f03c2b3ae6c361aa5d36741c3fc01e33e59e057f412bdb02adb0b695535454`,
  including the intentional temporary reviewer `gpt-6.2-sol` and adversarial
  reviewer `gpt-6.2-astra` pins. No model or global settings changed. Main
  project preference still absent. Plan unchanged. Only the four coder rows
  changed in the ledger. No new residual. Re-review and §6 live acceptance
  with the owner remain pending. No commit, push, wiki or status edits.

## Process-review checks · Round 2

- Reproduced R5–R7 with `node codex/hook.mjs lead stop` against disposable
  projects and compared the English cases with HEAD `427b1c9`. The extended
  Stop test at `test/codex-runtime.test.js:1561` failed before the fix.
  The false closer returned `''` instead of a missing-footer reason.
  The targeted rerun passed. The new cases check both a form block and
  absence of a missing-footer reason for live questions after examples.
- Compared 177 distinct Stop inputs with local `markdown_it` in CommonMark
  mode for fence and quote boundaries around the question and footer. Four
  mismatches in an intermediate probe exposed empty items with trailing
  spaces and single-dash Setext headings before quoted indented code.
  Final comparison passed 177/177, including tabs, mixed containers, both
  fence characters and parent dedents. This was a temporary check, with no
  runtime or test dependency added. Coverage is limited to the probed cases.
- `node --test test/codex-runtime.test.js` outside the sandbox exited 0.
  35 passed, 0 failed, 0 cancelled, 0 skipped in **96795.581167 ms**.
  The sandbox denied the boot-session lookup. The unrestricted suite ran
  the reclaim check. Existing `MODULE_TYPELESS_PACKAGE_JSON` warning.
  The language group took 17789.456125 ms during the 31617.4575 ms poll.
- Both edited JavaScript files passed `node --check`. Both Git whitespace
  checks and direct whitespace checks of the two task records passed.
  Checked the plan, plan review, brief, sprint board, model settings and
  reviewer-owned ledger sections against their entry digests. Unchanged.
  No new residuals or suppressions. Ledger stays `in-review` for re-review.
- Lead retains independent timed `npm test`. Pre-fix Verify exited 0 in
  **123396 ms wall time against 120000 ms**. Cause and post-fix full-suite
  timing remain unverified. No release, prove-red, separate build or lint
  lane applies. Live owner acceptance (§6) remains pending. Left temporary
  reviewer settings for Lead. No status, wiki, commit or push actions.

## Process-review checks · Round 3

- Before the fixes, direct JSON probes of `node codex/hook.mjs lead stop`
  returned empty output for all three reported failures. Confirmed the
  English R8 and indented English controls against HEAD `427b1c9`. The
  extended test at `test/codex-runtime.test.js:1561` (`Codex Stop`) failed
  before the fix on R9 with `actual: ''` and `expected: /What's next/`.
  Final Stop-only run passed 1/1 in 1540.436 ms.
- Compared the shipped process's footer and form outcomes with a temporary
  local `markdown_it` CommonMark check, retaining §4's English and question
  rules. First pass 601/607. An unbalanced bare link destination, a quoted
  attribute containing `>` and an invalid attribute each differed for both
  footers. After tightening those checks, an expanded run passed 673/675.
  Rejected an empty label after a completed reference too. Final **675/675**
  distinct inputs matched, covering R8 (206), R9 (210), R10 (180) and
  prior quote, list and fence cases (79). This measures these inputs only.
  No parser dependency added to the runtime or tests.
- `node --test test/codex-runtime.test.js` exited 0. **35 passed, 0 failed,
  0 cancelled, 0 skipped in 98661.662125 ms**. Stop took 1475.129833 ms.
  The language group took 18857.544417 ms during the 31802.07 ms poll.
  Ran outside the sandbox because it denied the macOS boot-session lookup.
  The reclaim test ran. Existing `MODULE_TYPELESS_PACKAGE_JSON` warning.
- Both changed JavaScript files passed `node --check`. Both Git whitespace
  checks and direct checks on the task records passed. Verified unchanged
  digests for the approved plan, plan review, brief, sprint board, pinned
  model settings and the ledger outside the coder responses. Ledger remains
  `in-review` for independent re-review. No residuals or suppressions.
- Lead retains fresh timed `npm test` after convergence. The pre-fix run took
  123396 ms wall time against 120000 ms. This focused run cannot clear that
  gate. Live §6 acceptance remains pending. No release, prove-red, separate
  build or lint lane applies. No global install, wiki, status, commit or push
  actions.

## Process-review checks · Round 4

- Ran the reported JSON inputs and controls against HEAD `427b1c9`, the
  pre-round hook and the revised `node codex/hook.mjs lead stop` with fresh
  run IDs. Reproduced all three. Before the fix the extended Stop test failed
  on R13 with both “End with What's next?” and “Ask actual owner questions”
  instead of empty output. Final Stop-only run passed 1/1 in 1921.498875 ms.
- Used local Python `markdown_it` 3.0.0 in CommonMark mode for block boundaries
  and §4 for expected footer and form decisions. First 6504 process comparisons
  passed. An additional scanner comparison found 9 mismatches in 126 inputs
  involving empty items and unprefixed reference destinations. Confirmed
  examples against the pre-round hook and applied the R11 corrections above.
  Final process replay matched **6630/6630** distinct messages, including 3564
  list and quote transitions, 2052 HTML and comment cases, 300 heading cases,
  588 earlier controls and the extra 126 inputs. These are sampled transitions,
  with no general Markdown conformance claim. Temporary comparison only.
- Nine further process checks passed for run isolation, consumption of the
  invocation marker, form availability, a missing footer, the second Stop
  attempt, the adversarial role and the ship-loop bypass.
- `node --test test/codex-runtime.test.js` exited 0. **35 passed, 0 failed,
  0 cancelled, 0 skipped in 95561.048334 ms**. Stop took 1794.230959 ms.
  The language group took 17306.130625 ms during the 31554.398083 ms poll.
  Ran outside the sandbox because it denied the macOS boot-session lookup.
  The reclaim test ran. Existing `MODULE_TYPELESS_PACKAGE_JSON` warning.
- Both edited JavaScript files passed `node --check`. Both Git whitespace
  checks and direct checks on the task records passed. Verified unchanged
  digests for the plan, plan review, brief, sprint board, model settings and
  ledger outside the coder responses. No residuals or suppressions. Ledger
  remains `in-review` for independent re-review.
- Per Lead, timed `npm test` follows review convergence. Prior Verify took
  123396 ms wall time against 120000 ms. Post-fix budget and live owner §6
  acceptance remain open. No release, prove-red, separate build or lint lane
  applies. No global install, wiki, status, commit or push actions.

## Process-review checks · Round 5

- Compared JSON Stop requests with fresh run IDs against HEAD `427b1c9`,
  the pre-round hook and the revised `node codex/hook.mjs lead stop`. On
  R14's English example HEAD required the form and the pre-round hook
  returned empty output. On R15 HEAD allowed completion and the pre-round
  hook replied “End with What's next?” Both revised outcomes match HEAD.
  The localized protocol and non-ASCII punctuation were checked against §4.
- The extended process test failed before the hard-break fix with the
  missing-footer reason. The plain-prose comment control initially failed
  with “Ask actual owner questions” for hidden text. Final Stop-only run
  passed 1/1 in 2453.244125 ms.
- Temporary process checks matched 1017/1017 messages before adding plain
  prose cases. The expanded run caught 6/1425 mismatches on the nested
  fenced delimiter documented in the decision log. After sharing container
  handling, **1425/1425 distinct inputs passed**. These covered 294 closing
  lines, 210 hidden cases, 66 fenced cases, 168 hard-break questions, 224
  English and 24 localized headings, 24 boundary and 7 earlier controls,
  and 408 embedded comment cases. Ten additional marker and bypass assertions
  passed, including run isolation and consumption, unavailable forms, retry,
  the adversarial role and the ship-loop skip.
- Used local Python `markdown_it` 3.0.0 in CommonMark mode for sample break,
  paragraph and fence boundaries. Expected Stop outcomes came from §4.
  Coverage is sampled. Inline comment detection is limited to clear pairs in
  plain prose and deliberately leaves lines with backticks or escaped
  openers alone. No general Markdown or raw HTML conformance claim.
- Final `node --test test/codex-runtime.test.js` exited 0. **35 passed,
  0 failed, 0 cancelled, 0 skipped in 94283.073334 ms**. Stop took
  2542.5345 ms. The language group took 20262.262125 ms during the
  31629.29175 ms poll. Two earlier focused runs also passed 35/35.
  Ran outside the sandbox after the macOS boot-session lookup was denied.
  Reclaim ran. Existing `MODULE_TYPELESS_PACKAGE_JSON` warning.
- Both edited JavaScript files passed `node --check`, both Git whitespace
  checks passed and the two task records passed direct whitespace checks.
  Unchanged digests for the brief, plan, plan review, sprint board, model
  settings, ledger outside coder responses and other product changes.
  No new residuals or suppressions. Ledger remains `in-review`.
- Independent re-review, post-fix timed `npm test` and live §6 acceptance
  remain with the Lead. Earlier Verify recorded 123396 ms against 120000 ms.
  No release, prove-red, separate build or lint lane applies. No project
  status, wiki, global install, commit or push actions.

## Process-review checks · Round 6

- Drove `node codex/hook.mjs lead stop` with JSON stdin and disposable run
  IDs. On both English examples HEAD `427b1c9` required the form. The
  pre-round hook returned empty stdout with either footer. The revised
  hook required the form with both. Local Python `markdown_it` 3.0.0 in
  CommonMark mode confirmed the visible question and quote boundaries.
- Before the fix the extended Stop test failed on `[slug]: prose` with
  “Ask actual owner questions” instead of empty output. The first patch
  passed the focused suite but missed 108 of 396 temporary wrap and
  unmatched-run inputs. After the paragraph correction the final Stop-only
  test passed 1/1 in 2511.785042 ms.
- Final process probes passed **1788/1788** transition cases, including
  inline escapes, matching runs of different lengths, real comments around
  code, lists, quotes, fences, hard breaks, split labels, destinations,
  titles, subsequent definitions, both footers and all three punctuation
  marks. **396/396** wrap and unmatched-run inputs passed, plus 36 block
  comment suffix checks. The two findings passed 40 run-marker, skip and
  footer checks, including marker consumption. Replayed Round 5's **1425/1425**
  messages and ten marker and bypass assertions successfully. These are
  sampled Stop checks. General Markdown and raw HTML rendering remain out
  of scope.
- All seven shared Claude preview skill lists matched HEAD, including the
  exact adversarial permissions label. No Claude launch. The focused file
  covered the French explanation binding and both K’iche’ spellings.
- Final `node --test test/codex-runtime.test.js` exited 0. **35 passed,
  0 failed, 0 cancelled, 0 skipped in 98958.198333 ms**. Stop took
  2702.126875 ms. The language group took 19755.549333 ms during the
  31578.880416 ms poll. Ran outside the sandbox after macOS denied access
  to the boot-session identity. Reclaim ran. Existing
  `MODULE_TYPELESS_PACKAGE_JSON` warning.
- Both edited JavaScript files passed `node --check`. Both Git whitespace
  checks and direct checks on the two task records passed. Verified stable
  digests for the brief, plan, plan review, sprint board, model settings,
  ledger outside coder responses and other product changes. No suppressions
  or new residuals. Ledger stays `in-review` for independent re-review.
- Per Lead, fresh timed `npm test` remains independent. Prior Verify took
  123396 ms against 120000 ms. Post-fix timing and owner-attended §6
  acceptance remain open. No release, prove-red, separate build or lint
  lane applies. No task status, wiki, global install, commit or push actions.

## Process-review checks · Round 7

Used JSON stdin with `node codex/hook.mjs lead stop` in disposable projects.
Compared HEAD `427b1c9`, the saved pre-R16 hook (verified Git blob
`7283b34a13c9e54398f9e50451cd78570a3287f9`), the incoming hook
(`5c283d18eaa863cc8a660e7d0772ab19a8613e5a`) and the revision. “Form”
means a form-only block. R16 and R18 agreed across both protocols on
each version supporting them. HEAD had only the English protocol.

| Input | HEAD (English) | Before R16 | Incoming | Revised |
|---|---|---|---|---|
| R16, inline code after the closing delimiter | Form | Allow | Form | Form |
| R18, code wraps before the literal opener | Form | Form | Allow | Form |
| R18, first two lines joined | Form | Form | Form | Form |
| R18, real comment after the span hides the question | Form | Form | Allow | Allow |
| R19, colon and body | Allow | Missing footer | Missing footer | Allow |
| R19, colon and visible question | Allow | Missing footer and form | Missing footer and form | Form |

- Before their respective fixes the extended process test failed with
  “End with What's next?” on R19 and empty output instead of
  `fkit_ask_owner` on R18. Final Stop-only run passed 1/1 in 2937.7285 ms.
- Temporary process matrix initially missed 18/2692, all on the continued
  `2.` line in the decision log. Final **2692/2692 passed**. Compared
  question visibility in sample prose with local Python `markdown_it`
  3.0.0 in CommonMark mode and HTML text outside comments, code and
  quotations. Tested both footer protocols, three question marks, matched
  and unmatched runs, escapes, real comments, lists, quotes, fences, and
  valid and invalid separators. Also passed 198 run, marker and bypass
  checks, including one-turn consumption and isolation. These are sampled
  §4 checks. General Markdown and raw HTML conformance remain out of scope.
- Replayed Round 6's 1788 transition inputs, 396 wrap and unmatched-run
  inputs, 36 block suffix checks and 40 run controls. Replayed Round 5's
  1425 inputs and ten marker checks. All passed. All seven shared Claude
  preview lists and the adversarial permission label matched HEAD.
  No Claude session launched.
- Final `node --test test/codex-runtime.test.js` exited 0. **35 passed,
  0 failed, 0 cancelled, 0 skipped in 99900.794125 ms**. Stop took
  3227.213625 ms. The language group took 23667.849041 ms within the
  31686.748042 ms poll. The earlier focused run passed 35/35 in
  98734.576084 ms. Both ran outside the sandbox because the macOS
  boot-session query was denied. Reclaim ran. Existing
  `MODULE_TYPELESS_PACKAGE_JSON` warning.
- Node syntax, Git whitespace and direct task record checks passed.
  Unchanged digests for the brief, plan, plan review, sprint board, model
  settings, ledger outside coder responses and other product changes.
  No new suppressions or residuals. Ledger stays `in-review` for re-review.
- Timed `npm test` and owner-attended §6 acceptance stay separate with
  Lead. Earlier Verify recorded 123396 ms wall time against 120000 ms
  (ADR-057 D10). No release, prove-red, separate lint or build lane
  applies. No task status, wiki, global install, commit or push actions.

## Process-review checks · Round 8

- Reproduced R20 and R21 with JSON stdin to `node codex/hook.mjs lead stop`
  against HEAD `427b1c9`, the incoming hook `47055dae1b93de6ff73f70d9bdeaba894ed50126`
  and the final hook `8171b4ae812acf2885e1411e200badbd4ad58772`. Local
  `markdown_it` 3.0.0 in CommonMark mode rendered both colon forms identically
  and both italic labels as H2 with emphasis. HEAD and the revision allowed
  all three body-only cases. The incoming hook reported a missing footer on
  each. With a trailing question the revision gave only the form block,
  including the same-line R20 case which HEAD missed.
- The extended Stop test first failed on R20 with “End with What's next?”.
  Final `node --test --test-name-pattern='Codex Stop' test/codex-runtime.test.js`
  passed **1/1** in 3051.687625 ms. Existing `MODULE_TYPELESS_PACKAGE_JSON`
  warning. Both changed JavaScript files passed `node --check` and
  `git diff --check` passed.
- Disposable process checks passed **1253/1253** plus **54/54** marker and
  bypass checks. Included both footer protocols, the three question marks,
  paired and uneven emphasis, R2 quote and list fences, R15 hard breaks
  and literal backslashes, R16/R18 separately and together, R17 references
  and R19 separators. A separate in-memory comparison of 72075 delimiter,
  separator and body combinations preserved every prior positive and
  every question decision in that sample. These are bounded protocol checks.
- No new residuals or suppressions. Ledger remains `in-review`. Lead owns
  re-review, independent timed `npm test` (ADR-057 D10) and owner-attended
  §6 acceptance. This worker skipped the full suites and unrelated checks
  per dispatch. Release and prove-red paths unchanged. No separate build
  or lint command applies.

## Process-review checks · Round 9

- Reproduced `## *What's next?*<!-- note -->` with JSON stdin to the Stop
  hook. Local `markdown_it` 3.0.0 in CommonMark mode rendered the exact
  label in an H2 followed by a hidden comment. HEAD `427b1c9` allowed it.
  Incoming hook `8171b4ae812acf2885e1411e200badbd4ad58772` reported a
  missing footer. With a separate `Proceed?`, HEAD required the form and
  the incoming hook reported both reasons. The revised hook
  `3a11639ad7c6fef8c490b48d4008e9a54d7f22fd` matched HEAD on both and
  caught same-line questions that HEAD missed.
- The extended Stop test failed before the fix with “End with What's next?”.
  Final `node --test --test-name-pattern='Codex Stop' test/codex-runtime.test.js`
  passed **1/1** in 3088.882834 ms. Existing `MODULE_TYPELESS_PACKAGE_JSON`
  warning. Both edited JavaScript files passed `node --check`. Git whitespace
  check passed.
- Disposable Stop process checks passed **1029/1029** plus **48/48** marker
  and bypass checks. Covered both protocols, all three question marks,
  quotes, fences, relative list indentation, literal and hidden comments,
  escapes, inline and wrapped code, references, hard breaks and separators.
  The first run matched 1014/1017. All three mismatches expected a heading
  after a list marker with five columns of padding. CommonMark rendered
  indented code. Corrected the temporary expectations and added nearby
  space and tab controls. No source change for those mismatches.
- No residuals or suppressions added. Ledger stays `in-review` for reviewer
  corroboration. Per dispatch, Lead owns fresh timed `npm test` and live
  §6 acceptance. The previous full run covered the prior source. No unrelated
  focused run, release or prove-red checks. No separate lint or build applies.

## §5 · Timed Verify and Round 10

- `npm test` ran from `2026-12-14T10:48:34.503652+00:00` to
  `2026-12-14T10:50:03.542632+00:00`. Exit 0 in **89,038.6425 ms**
  wall time, within ADR-057 D10's 120,000 ms. Of 986 tests, 985 passed,
  0 failed or cancelled, 1 skipped (optional board snapshot benchmark).
  Loopback listen and macOS boot-session checks passed. 30 existing
  `MODULE_TYPELESS_PACKAGE_JSON` warnings.
- Before and after manifests matched the working tree on all 11 paths
  (blobs, modes and tracking). HEAD stayed at `427b1c952f7ee4fe2c123f1b44d3b7836dcd4211`.
  Round 10 in `review.md` matched the approved plan and the same hook and test
  blobs. Sol and Astra matched 292 and 685 direct Stop expectations respectively.
  R22 passed. Ledger `closed-out`, no open findings. Restored model settings
  verified by SHA-256 `339a03b91a563f4af5f2ce15d7e88d865db3154bcd63057ebe42861521ec50db`.
- The unattended R16 fix introduced R18, triggering the ADR-055/032 audit
  recorded in Round 7. Both passed together in later review. Lead reported
  one focused Git-ignore recovery failure, then a pass on unchanged retry
  and in subsequent full suites. This run also passed it. Cause unconfirmed.

## §6 · Live checks · installed fixture `b32886a9da828488` · Codex v0.177.4

**Authorization relayed by Lead**

- 2026-12-13 16:49:00 UTC, live Lead `fkit_ask_owner` — “Approve 0548 implementation and checks (Recommended)”
- Amendment recorded 2026-12-14 13:03:52 UTC, live Lead chat — “Use agent verification for the remaining 0548 checks”

Agent choices and approvals were synthetic. No owner acceptance inferred.

**Owner-operated**

- Existing project greeted in English with an English startup form. Model settings
  stayed intact. Picking Russian localized confirmation, next reply and ordinary
  form in-session. Restored English.
- After a typo correction, “Please run /fkit-language” opened the skill. The
  standing explanation ended without another form. Chat “Russian” saved `ru`
  and confirmed in Russian that turn. A custom question got a Russian explanation.
  The form reopened on request. Esc at either stage kept `ru`.
- The “Never mind” screenshot showed cancellation. Disk retained `ru`. The
  owner’s bounded transcript check was inconclusive.

**Agent-operated · fresh private native terminals**

- A fresh Lead accepted custom “Never mind”. The generic checker missed the
  code-mode helper. Tracing its stored result confirmed the next `fkit_language`
  call used that receipt for `dismiss` and succeeded. No choice remained pending.
  Disk retained `ru` (0600) and the next ordinary form used Russian.
- Direct Coder and Lead greeted and replied in Russian. Both Lead launches showed
  trusted, enabled Stop. It blocked a missing footer, accepted the correction
  and passed a separate localized footer first try. Coder hook trust was declined.
  One Coder reply lacked a footer. Coder Stop remains unverified.
- Lead relayed the read-only Architect result and decision question verbatim
  (666 UTF-8 bytes), preserving `node --version`, `docs/example-note.md`, `0548`,
  `NEEDS-DECISION` and the fictional `"Approved example only"`. Russian choices
  and explanation verified. Lead quoted the synthetic choice «Полный» exactly.
  All 110 baseline files matched. Only the expected Architect prompt and Coder
  form marker appeared.
- Second worker report — existing project started in English without a preference.
  Native picker saved `ru`. Meanwhile, a fresh project’s bare launch yielded an
  English Producer greeting, interview and follow-up. Its Lead stayed English
  without a preference. In the first project, custom form input switched
  confirmation and follow-up to Spanish. Relaunch greeted and prompted in Spanish.
  Choosing English on that form saved explicit `en`. Confirmation, relaunched
  greeting and follow-up were English. Baselines matched (111 existing, 108
  fresh), plus expected skill generation in the fresh project. Synthetic model
  settings stayed intact. Preferences had mode 0600.

**Limits.** No available v0.177.4 profile lacked usable forms. Live chat-only
selection remains unverified. The focused automated substitute passed 1/1 for
unavailable forms, failed delivery and one-use chat authority. Automatic permission
review timed out on the first attempt to close the second worker’s disposable
terminal. Lead subsequently closed that terminal and verified the session exited.
