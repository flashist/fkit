# Review — 0556

Task: ai-agents/tasks/done/0556-make-ai-board-available-during-active-fkit-sessions/brief.md
File(s) under review: round 6, approved plan 12. Only `codex/settings.mjs:142` against `.fkit/tmp/before-r6/settings.mjs`, Git blobs `b6eeeb424b4430b13d6932c7f163056e30b4fe2e` → `9adc79b323af34fb628efa971d59057c05217340`.
Status: closed-out
Coverage: both reviewers measured — primary Codex `gpt-6.2-astra` ran 108 paired observation schedules through the skills path. Independent read-only Codex CLI 0.177.4, `gpt-6.2-sol`, exited 0 after running 39 reader/setup and 5 save cases per blob. Both used write-free Node fixtures.

## Reviewer findings

| # | Round | Sev | Location | Claim |
|---|---|---|---|---|
| R1 | 1 | medium | `codex/board-session.mjs:359`, `controller.abort()` | A single unavailable CLI sample at renewal cancels the entire observer. The claim must lapse, but the same live CLI then loses its ability to prove its identity again. Injecting one missing sample produced one admission and a permanently aborted launcher controller. The suspension test starts a separate client at `test/board-reader-host.test.js:1253`. |
| R2 | 1 | medium | `bin/fkit-board.mjs:230`, `process.cwd()`, and `bin/fkit-board.mjs:772`, helper spawn | Helpers inherit the manual server's starting directory. If that directory is removed, obtaining or restoring it can throw ENOENT while checking another project. `checkIdentity` classifies that as a moved project and the serving worker retires its valid ID. Injecting the cwd failure marked an unchanged pinned project stale. |
| R3 | 1 | medium | `codex/board-session.mjs:344`, `while (!signal.aborted)` | An expired or definitively refused first admission falls through to a new 45-second budget. A never-admitted session can keep probing an incompatible listener for its whole lifetime. With a healthy simulated CLI and expired admissions, the coordinator started attempts at 0, 45 and 90 seconds. Plan §11 bounds initial admission and separately permits recovery of surviving sessions. |
| R4 | 1 | medium | `bin/fkit-board.mjs:2089`, `process.execve` | Every manual invocation now requires a Node API absent on Node 20.19.6. On that runtime the candidate's `--help` exits 1 with a TypeError before parsing options. HEAD's help exits 0 on the same runtime. The board guide specifies no such minimum. |
| R5 | 1 | medium | `bin/fkit-board.mjs:584`, `listTaskDirs(root)`, and `bin/fkit-board.mjs:267`, `scan.pin` | The exported `makeReader({root, dashboard}).snapshot()` depends on scan state initialized privately by the CLI. Identical standalone calls returned 556 tasks at HEAD and threw on the candidate's first read. The CLI benchmark passed because it initializes that state itself. |
| R6 | 1 | low | `claude/fkit-claude.sh:122`, `exec node`, and `bin/fkit-board.mjs:2089`, clean re-exec | The public manual board command starts Node with inherited interpreter options before reaching its clean re-exec. A stale preload prevented even `./bin/fkit board --help` from starting (exit 1), so a new manual client with that environment cannot join a healthy reader. |
| R7 | 1 | low | `docs/board.md:80`, “clears all registrations” | The running instructions promise Ctrl+C in the first manual terminal ends all access. When automatic serving started first, controller exit clears manual registrations and leaves live automatic claims readable. The guide describes that behavior at line 66, the release logic implements it at `bin/fkit-board.mjs:1156`, and the controller test expects the surviving project's page to return 200. |
| R8 | 2 | medium | `codex/fkit.mjs:398`, “Date.now() < expires”, and `codex/fkit.mjs:438`, synchronous login check | Both reviewers found that valid direct launches lose the board when CLI startup blocks delivery of the initial eligibility reply. The real worker reported true at 34 ms. A successful simulated preflight kept the launcher busy until 1,979 ms, when it discarded the reply. The role continues without its board for that launch. |
| R9 | 2 | medium | `bin/fkit-board.mjs:297`, “if (!st) return []”, and `bin/fkit-board.mjs:378`, “scan(sprints, 'open')” | After startup, losing a required top-level data directory makes healthy cards disappear on refresh. With missing-directory results injected, the same reader returned zero tasks or zero sprints and a passing check each time. Root validation refused both states. Keep optional empty buckets and genuinely empty projects valid. |
| R10 | 2 | medium | `bin/fkit-board.mjs:1196`, last-client shutdown, and `bin/fkit-board.mjs:1633`, “if (retired) return” | If the last owner leaves after a new client upgrades but before it registers, shutdown closes the new socket. A compatible reader disappearing at that point ends the new session’s first admission with time still available. The independent fixture counted one attempt after close and two after explicit retirement. Preserve R3’s single initial deadline and definitive refusal. |
| R11 | 2 | low | `codex/board-session.mjs:135`, retained key comparison, and `codex/board-session.mjs:358`, “if (!evidence) return false” | With a surviving wrapper, confirmed loss or replacement of its native CLI becomes the same null result as a transient probe failure. Access expires correctly, but the launcher keeps starting eligibility and process probes for the wrapper’s lifetime, eventually every ten seconds. Preserve R1 recovery when proof is temporarily unavailable. |
| R12 | 3 | medium | `codex/fkit.mjs:447`, “launchArgs”, and `codex/fkit.mjs:399`, “Date.now() < expires” | After successful async version and login checks, synchronous role argument preparation can still discard a timely eligibility reply. With a 1.9 s delay in the real ownership lookup, the eligibility helper sent true at 219 ms, the launcher returned null at 1,970 ms, and the role exited 0 without its board. Keep the initial sample deadline and cancellation guard. |
| R13 | 3 | medium | `bin/fkit-board.mjs:1586`, “err.code !== 'ECONNREFUSED'”, and `bin/fkit-board.mjs:1820`, “if (closing” | A compatible reader can accept TCP and shut down before sending HTTP 101. Dropping its sole manual controller at the next accept produced ECONNRESET and ended the new session’s first admission after one attempt in 2 ms. The post-upgrade retry starts too late. Preserve R3’s single deadline, terminal explicit refusals and fingerprint checks before sending a project path. |
| R14 | 4 | medium | `codex/settings.mjs:135`, “version(before)”, and `codex/materialize.mjs:152`, “localSettings(selection, 'skills')” | A concurrent append to the same regular `.gitignore` can stop role startup even when the skills rule is already present. Both fixtures simulated growth on the same descriptor. The second version check threw, and setup propagates the error before launching the role. Preserve the append-only and file-identity guards when retrying a settled read. |
| R15 | 4 | low | `bin/fkit-board.mjs:290`, “ensure(!changed)”, and `bin/fkit-board.mjs:922`, “operation !== 'validate'” | When a listed task moves before its first stat, only the changed bucket has an earlier version. Final verification throws an unclassified error and skips the ordinary move retry. Both fixtures rejected the warm refresh and the next read succeeded. The HTTP handler maps that error to 503. Preserve full verification on the fresh scan. |
| R16 | 5 | low | `codex/settings.mjs:142`, `current.size >= file.size` | A descriptor stat can observe growth and the following path stat can observe a newer version at that same size. The growth check accepts this observed non-growth edit and skills setup proceeds to append its rule. Both in-memory fixtures confirmed one managed write, with the edited owner bytes retained. Preserve R14 recovery for genuine growth between either pair of observations. |

Round 2 · R1–R7 fixes verified against current code, with installed evidence relayed for R1–R3. Four new defects. No accepted residuals. Plan §8 permits skipping a full reader, including the observed full serving queue. The latest relayed parallel suite passed 1,032 tests with one optional skip in 124.802 s, 4.802 s over budget. The 110.829 s pass predates the fixes. Fresh timing pending at handoff.

Round 3 · Two new failure windows in R8 and R10. Async preflight and the post-upgrade retry passed their original cases. R9 rejected missing task and sprint directories and recovered after restoration. R11 distinguished a reaped CLI from a transient lookup failure. No accepted residuals or ADR suppression. Act on R12 and R13. No new installed, authenticated, trusted-hook or full §§13–15 run by the reviewers. Lead relayed 291/291 targeted checks and a pending full-suite result. Earlier full runs took 124.802 s and 113.573 s against the 120 s budget.

Round 4 · R12 and R13 passed. An initial sample returned true after 2,106 ms of delayed delivery. Late helper completion, delayed renewal and cancellation returned null. Alternating silent closes before and after upgrade stopped after eight attempts and eight fresh checks in 3,989 ms. A partial reply and a refusal each stopped on the first connection. Loss of fresh proof prevented a second connection. R1–R11 retain their dispositions. No timing-test regression found. R14 and R15 are distinct candidate defects from simulated filesystem timing, separate from the two corrected windows. Neither calls for relaxing identity checks or reopening an accepted tradeoff. No settled findings suppressed.

The timing-test blob matches the isolated runs reported by Lead (1,032 passes and one opt-in skip each, 110.97 s and 109.39 s). Fresh combined Verify was pending at handoff. No new authenticated installed run, integrated trusted Stop run, private network isolation check or complete plan §§13–15 run by either reviewer. Automatic access remains limited to macOS Codex CLI 0.177.4 text turns. Form-only readiness, Claude, Linux and other versions remain disabled. Lead relayed successful healthy Node wrappers and renewal stopping on CLI death. A transitional shell child failed to qualify in a synthetic case only. Ordinary CLI failure is unproven.

Round 4 review scope and coverage (archived verbatim)

File(s) under review: round 4 working tree against HEAD `5e3c17d`, all 15 modified paths plus all five untracked paths (`codex/board-session.mjs`, task `plan.md`, `plan-review.md`, `worklog.md` and this ledger). Approved plan 12. Focus on R12, R13, their interactions with R1–R11, and the timing-test changes.
Coverage: both reviewers measured — dispatcher selected primary Codex `gpt-6.2-astra`. The read-only independent Codex CLI 0.177.4 pass reported `gpt-6.2-sol` and exited 0. Both ran write-free Node fixtures for delayed eligibility, admission retries, concurrent ignore-file growth and a task move during a warm refresh. The primary also measured real loopback transport loss.

Round 5 · R14's original append race passed. The primary observed complete rereads from byte zero after one and two growth events. Three exhausted the bound. Preference growth, oversize, short reads, read errors, link count, replacement and an isolated same-size edit still refused. R16 is a newly accepted sequence involving both growth and a same-size edit. The baseline stopped before any managed write. No owner-byte loss observed. R15 passed for both tasks and sprints. A warm standalone refresh returned the settled card on the same call. Two successive moves and an I/O error failed, then the next clean refresh recovered. The independent pass also exercised simulated IPC, validation and transfer. The primary corrected its sprint fixture's expected status to the reader's `Done` and reran all six sprint cases successfully.

One new low defect. No settled findings suppressed. Recommend acting on R16. Combined Verify was underway per Lead. Neither reviewer ran live HTTP, installed authenticated sessions, the full suite or the full §§13–15 matrix in this round. The existing platform and readiness limits remain as recorded in round 4.

Round 5 review scope and coverage (archived verbatim)

File(s) under review: round 5, approved plan 12. Only `codex/settings.mjs` and `bin/fkit-board.mjs`, against their exact round-4 copies in `.fkit/tmp/before-r5/`.
Coverage: both reviewers measured — dispatcher selected primary Codex `gpt-6.2-astra`. The independent read-only Codex CLI 0.177.4 pass reported `gpt-6.2-sol` and exited 0. Both executed before/after Node fixtures for concurrent ignore reads and warm board moves, including failure and recovery cases.

Round 6 · R16 verified fixed. Zero new findings. Of 108 paired skills-setup schedules, exactly three outcomes changed. Growth followed by an observed same-size version mismatch at `codex/settings.mjs:142` now fails before reading or after reading with zero managed writes, and fails during post-append verification with exactly one. The independent pass confirmed the same refusal on preference save before preference creation. R14 passed for growth at either adjacent observation or both. Two rereads succeeded and a third was refused. A concurrent writer supplying the skills rule resulted in zero managed appends. A short append failed after one write at `codex/settings.mjs:188`.

An edit and growth entirely between two samples appear as net growth to both versions. No observed same-size mismatch was accepted by the candidate. R1–R15 retain their historical dispositions. No settled findings suppressed. Recommend closeout of this delta review. Combined Verify was in flight per Lead. Neither pass ran the full suite, a live race, an installed launch or the full plan §§13–15 matrix. Prior platform and readiness limits still apply.

## Coder response

| # | Verdict | Defect / Frontier | Action | Status |
|---|---------|-------------------|--------|--------|
| R1 | CORRECT | Defect (medium) | `codex/board-session.mjs` now drops a claim on missing proof and checks the retained identity and eligibility before recovery. | ✅ done |
| R2 | CORRECT | Defect (medium) | `bin/fkit-board.mjs` starts helpers in `/` and passes the original cwd with the raw root for validation. | ✅ done |
| R3 | CORRECT | Defect (medium) | `codex/board-session.mjs` permits new admission budgets only after confirmed membership. `docs/board.md` clarifies the deadline. | ✅ done |
| R4 | CORRECT | Defect (high) | `bin/fkit-board.mjs` uses a clean child tied to foreground lifetime by a pipe when `execve` is unavailable. | ✅ done |
| R5 | CORRECT | Defect (medium) | `bin/fkit-board.mjs` pins standalone readers, starts and verifies each scan, invalidates failed caches and keeps the benchmark pin. | ✅ done |
| R6 | CORRECT | Defect (low) | `bin/fkit` limits the public board environment before Node starts, preserving page override and role dispatch. | ✅ done |
| R7 | CORRECT | Defect (medium) | `docs/board.md`, `README.md` and `bin/fkit-board.mjs` help now explain both start orders and which links survive Ctrl+C. | ✅ done |
| R8 | CORRECT | Defect (medium) | `codex/fkit.mjs:437` (`observedPreflight`) runs candidate version and login checks asynchronously so the original eligibility deadline still applies. | ✅ done |
| R9 | CORRECT | Defect (medium) | `bin/fkit-board.mjs:616` (`snapshot`) checks both required directories before scanning or using cached cards. Optional buckets can still be absent. | ✅ done |
| R10 | CORRECT | Defect (medium) | `bin/fkit-board.mjs:1594` (`unanswered`) retries a compatible close before any control data inside the same budget. Explicit refusals stay terminal. | ✅ done |
| R11 | CORRECT | Defect (low) | `codex/board-session.mjs:380` (`evidence.lost`) stops recovery on confirmed exit or identity change. A missing sample still drops only the current claim. | ✅ done |
| R12 | CORRECT | Defect (medium) | `codex/fkit.mjs:377` (`boardProbe`) checks completion in the helper against both original deadlines. Only the initial sample tolerates delayed delivery. Abort still wins. | ✅ done |
| R13 | CORRECT | Defect (medium) | `bin/fkit-board.mjs:1426` (`req.socket?.bytesRead`) retries silent automatic transport loss before HTTP 101 with fresh checks. `openBoardSession` shares eight attempts and one deadline across phases. Replies and mismatches remain terminal. | ✅ done |
| R14 | CORRECT | Defect (medium) | `codex/settings.mjs:135` (`retries`) permits two rereads from offset zero only for growth of the same single-link `.gitignore`. A stable version is required. No write is retried. | ✅ done |
| R15 | CORRECT | Defect (low) | `bin/fkit-board.mjs:296` (`listedStat`) marks a vanished listed task or sprint as moved. Both readers discard the cache and use their existing single fully verified retry. | ✅ done |
| R16 | CORRECT | Defect (low) | `codex/settings.mjs:142` (`version(current) === version(file)`) requires the path version to match the descriptor or show further growth. Same-size edits after growth now fail. R14's two rereads and single write remain intact. | ✅ done |

Round 1 · Seven novel defects. No prior responses, regression against a prior fix,
oscillation, accepted residual or applicable ADR suppression. Act on all seven.
Focused checks passed. Changes need independent verification and re-review.

Round 2 · Four new defects, all fixed. Suppressed as settled — none.
No frontier move or oscillation. R3's initial deadline and refusal limits
and R1's transient recovery remain in force. Independent Verify and re-review pending.

Round 3 · Two new availability defects fixed. Suppressed as settled — none.
No frontier move or oscillation. R8 and R10 covered different windows.
R3's single initial deadline and definitive refusals remain in force.
Independent Verify and re-review pending.

Round 4 · Act on two new defects. Suppressed as settled — none. No
frontier move, regression against R1–R13 or oscillation. Both fixed.
Independent Verify and re-review pending.

Round 5 · Act on one new defect. Suppressed as settled — none.
R16 preserves growth at either check and rejects an observed same-size
edit between checks. No frontier move or reversal of R14. Independent
Verify and re-review pending.

## Accepted residuals (shared, do-not-re-litigate)
