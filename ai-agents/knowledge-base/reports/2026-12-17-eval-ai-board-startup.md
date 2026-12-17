# AI Board availability at FKit startup — 0553

**2026-12-17 · Sprint 15 · Assessment by fkit-architect · INCOMPLETE**

**A healthy board exposed another project's task.** A was the only registered project.
Its linked task folder served B's card, brief and worklog. Both installed runs completed.
Private loopback was unavailable. The suite passed before and after review corrections.
The owner approved scoping active-session availability in Sprint 15. Implementation remains unapproved.

**Architect's recommendation — conditional GO for separate scoping of active-session
availability.** Limit automatic access to consenting projects with a live interactive
session. Preserve independent manual serving. This best fits hands-free startup without
opening tabs or leaving an unmanaged service. The cost is substantial. The reader knows
which projects it serves but cannot tell who still needs them. A launcher change alone
cannot guarantee cleanup or isolation. Keep manual launch if those changes or the
exposure conditions are unacceptable.

## Evidence and limits

- **0553 installed observations.** Both macOS runs completed preflight and all 15
  measured phases with zero failures or skips. Only the installed `fkit board` ran
  against synthetic projects. No browser, live roles, Linux or automatic startup runs.
- **Plan gap.** Docker startup required privileged host configuration. The attempt
  stopped and left no Docker processes. The macOS sandbox limited writes to scratch
  and TCP to shared IPv4 loopback. It provided no private network. Each run used 331
  `lsof` checks. Ownership snapshots cannot exclude a concurrent listener replacement.
- **Historical evidence.** 0549 recorded an earlier disposable install with shared A/B,
  stable links, aliases, restart, overrides and unrelated listener checks. The current
  reader SHA-256 matches its later verification record, which explicitly excludes an
  installed or Chromium rerun. See
  `ai-agents/tasks/done/0549-serve-project-boards-from-one-local-fkit-server/worklog.md:204–216,941–967`.
- **Source** below refers to the working tree including uncommitted 0549. **Projections**
  describe conditions each automatic option would have to meet. Neither has been built
  or measured. Lead confirmed the three candidates and priorities.
- **Verification.** In isolated full-history copies, `npm test` exited 0 on Node
  24.13.0 before and after corrections (110.813 s and 110.122 s wall time).
  Each run had 1,014 passes in 1,015 tests across 42 suites, zero failures or
  cancellations, one opt-in board benchmark skip and 30 `MODULE_TYPELESS_PACKAGE_JSON` warnings.
- **Review closed out.** Round 2 confirmed the corrections to cancellation,
  reader ownership and runtime readiness, with no new defects. The independent
  second opinion was reasoning-only. Private loopback remains unverified.

## Installed 0549 observations

Both runs used Node 24.13.0, temporary `HOME`, `TMPDIR`, `FKIT_BIN` and `FKIT_SHARE`,
no `FKIT_AIBOARD`, updates or self-hosting. The default shell could not create its
temporary heredoc file under confinement. Only `sh install.sh --local` used dash as
`sh` (exit 0 both times). Seven installed files matched the snapshot including
uncommitted 0549, the unchanged launcher, reader, dashboard and bundled page.

The two `results.json` records identify runs 1 and 2 by total time (23646 / 25616 ms).
Times below measure spawn to banner for success, spawn to exit for refusal and
signal to exit for stops. All successful joins exited 0. Each foreground owner
held one loopback listener until signalled. Picker counts came from the reader.

| Case | Run 1 / run 2 (ms) | Observed result |
| --- | --- | --- |
| Invalid root | Cold 1576 / 3487, explicit 78 / 83 | Exit 2. No cold listener. Existing A and its link survived the explicit failure. |
| Default A, repeat A | Cold 121 / 136, repeat 192 / 197 | One owner, one A entry and the same link. Cold scoped reads verified by 407 / 421 including ownership checks. |
| Concurrent joins to manual A | B 223 / 228, relative B alias 223 / 227, A 201 / 205 | A kept ownership and its link. Both B requests shared a second link. Repeating B from A (193 / 196) kept that link. |
| Simultaneous A starts | Owner 125 / 126, join 193 / 198 | One owner, one picker entry and one link for both launches. |
| Simultaneous A, B, A starts | Owner 127 / 133, joins 202 and 223 / 228 and 227 | A won run 1, B won run 2. Unscoped reads followed the winner. Two entries, one link per project. |
| Move B | Old root 79 / 82, new root 211 / 212 | B stayed listed until reading its old link returned 404. Old root exited 2. New link served B under the moved root. A stayed available. |
| Stop and restart | SIGINT 12 / 11, A 116 / 118, B 232 / 205 | A restarted alone. B rejoined. Both needed new links. |
| Crash and restart | SIGKILL 10 / 11, B 124 / 119, A 230 / 205 | B restarted alone. A rejoined. Both needed new links. |
| Unrelated listener | Responsive 120 / 143, silent 3126 / 3132 | Exit 2 both ways. The test peer saw no synthetic project path and kept the default port. |
| Manual recovery | A 117 / 120, B 215 / 212 | A used `--port 0`. B joined the printed port. Two picker entries. Only the unrelated listener remained after stopping A. |

**Data and guards.** Both runs checked the page, board, task `0001`, health check
and Backlog. Run 2 also retained the returned identities. Ordinary A and B reads
matched their respective roots, cards, briefs and worklogs.

- Using B's valid link for A returned five 200s and healthy, read-only B data.
  With A's task folder linked to unregistered B, all five reads also returned 200.
  The root matched A, the picker listed only A and the check reported no problems.
  All three task fields came from B. Restoring the folder restored A's data.
- Replacing A's backlog directory with a file left its page at 200 and all four
  data calls at 503. Both entries stayed listed. B worked and A recovered on repair.
- Per run, 16/16 foreign Host requests returned 403 and 16/16 POSTs returned 405.
  Unknown, moved and pre-restart links returned 404 on all five reads while online.
  After stop and crash, listener absence and exclusive rebind confirmed downtime.
  The downtime checks sent no requests.

**Cleanup.** Per run, 33 comparisons of 24 manifest entries matched the expected
fixtures through deliberate changes and the original state at teardown. All 24
children closed. Cleanup removed the temporary install and fixtures. No update files
or test listeners remained. Separate process-group checks reported zero survivors.
The two saved records alone cannot verify those separate checks.

## Which launches count

The installed wrapper delegates to `bin/fkit`. A checkout in the working directory can
take over before argument parsing. Board and update commands take the shell path.
Ordinary launches run shell management first, then the public dispatcher for both Codex
and configured Claude. The standalone Claude shell has its own lifecycle and ultimately
uses `exec`. Its historical Node assumption no longer describes public role launches.
See `install.sh:80–99,140–163`, `bin/fkit:4–15`,
`claude/fkit-claude.sh:114–125,172–205,526–569,623–635`, `codex/fkit.mjs:254–258,302–318`.

| Launch today | Architect's eligibility projection for both automatic options |
| --- | --- |
| Bare initialized project waits for the role menu. Enter selects Lead. | Consider explicit and selected top-level interactive roles in either public runtime only once ready. Require a valid, initialized, consenting project. Readiness remains unverified. |
| Bare fresh project runs setup, optional intake and Producer onboarding. | Skip all three. Consider only the subsequent Lead session after successful onboarding and clearance of the freshness marker. Consent remains separate. |
| Explicit role on a fresh project bypasses onboarding. | Preserve the requested role. Skip automatic publication. |
| Quit, invalid choice, cancellation before admission, noninteractive refusal, failed setup, intake, onboarding or runtime preflight | No new registration. Preserve existing boards and the launcher's own exit behavior. Cancellation during admission has separate risks below. |
| Help, setup only, management, updates, configure, settings, models, preview, explicit board commands | No automatic action. Preserve explicit board behavior. |
| Headless execution, public consults, spawned workers, adversarial reviewer | Exclude. Preserve the adversarial role's restrictions unless separately authorized. |

Setup can create task and sprint directories before selection or authentication.
Even refusal of the project tree can yield shell setup-only success. Freshness is
checked on the bare interactive path. Neither directory creation nor successful
onboarding grants local read access.

The public launcher checks the CLI version command for both runtimes. Only Codex
also gets a version requirement and a login status check. Configured Claude can
pass preflight on a successful version command alone. The launcher prints its
opening message before constructing arguments, then waits for the CLI to exit.
Neither preflight nor that message confirms a ready interactive role. How to
verify readiness before publication remains open for both runtimes. If admission
has already begun when spawning fails, the same cleanup risks apply as on cancellation.

Sources — `codex/fkit.mjs:41–79,268–318,363–443`, `codex/settings.mjs:5–21`,
`codex/claude.mjs:4–14`, `codex/server.mjs:61–82`, `codex/materialize.mjs:126–139`,
`claude/fkit-claude.sh:367–383,498–502`, `claude/fkit-claude-init.sh:89–112,187–211,675–678`.

## Selecting the project and proving availability

**Root.** Both commands default to the working directory. Public roles resolve
`--root` lexically, accept an empty value as the working directory and take the last
repeat. Session checks reject symlinks at the root and checked descendants. The board
rejects empty or repeated roots and resolves physical paths. A symlink followed by
`..` can therefore select different projects. Ordinary aliases of one physical project
usually share a registration. Require the actual session root and running installation.
Skip ambiguous selection, missing or unreadable task or sprint trees and failed dashboard
validation. Never replay ambiguous arguments, search parents or substitute the install tree.
See `codex/fkit.mjs:41–68`, `codex/settings.mjs:9–21`,
`bin/fkit-board.mjs:132–178,635–684,1213–1235,1251–1262`, `docs/board.md:65–78`.

**Live link.** For every shared option, verify a current compatible registration, the
returned project page and a successful scoped board read with `read_only` true and
the expected physical project's `ai-agents` path. Compare distinct A/B briefs and
worklogs under the same task number. Check reported problems separately. A valid B
link can return healthy data for the wrong project. Unknown or confirmed stale IDs
return 404. HTML can succeed while data returns 503 or a check reports problems.
A failed refresh can leave old cards visible. A process, port, banner, picker name,
ID shape or unscoped page alone proves too little. Unscoped reads stay tied to the
first project, even if it expires. They must never silently switch to B.
See `bin/fkit-board.mjs:502–557,595–608,781–789,1147–1176`, `docs/board.md:84–112`.

**Exposure.** 0549 permits explicit requests for the server lifetime. All options
must preserve loopback binding, Host checks (foreign names get 403), GET-only reads
(other methods get 405) and separate project workers. All boards still share one
browser origin. Local clients can list names and IDs and read paths, briefs and
worklogs. Fresh challenges check compatibility before sending the root. They cannot
authenticate a local user or executable. Automatic access changes who initiates
publication and how long it lasts. Both need project-specific authorization.
See `ai-agents/tasks/done/0549-serve-project-boards-from-one-local-fkit-server/brief.md:35–49`,
`bin/fkit-board.mjs:616–633,877–882,903–984,1130–1149,1184–1185`, `docs/board.md:93–97`.

**Linked data.** Device and inode checks pin the project and its `ai-agents` directory.
Task directories, briefs, worklogs and sprint discovery can follow links beneath them.
Even with B unregistered, a link in A can expose B's data through A. A launch-time
check cannot cover later filesystem changes. Automatic access needs an explicit
containment or trust decision. No option proves isolation from a hostile filesystem.
See `bin/fkit-board.mjs:226–303,502–557,635–699`.

## Lifecycle comparison

A and B are distinct projects. “Active” ends automatic access at the last session
exit per project. “Idle” retains it for a bounded grace period per project. Both
projections assume successful admission unless indicated. In every row, manual
board work is separate from role startup. Automatic work must leave FKit usable
after a bounded wait, even if no board is ready. Existing launch errors still apply.
No option requires opening a tab.

| Case | Installed manual command · source | Active sessions · projection | Shared with idle expiry · projection |
| --- | --- | --- | --- |
| Cold A | Role launch serves nothing. Explicit command validates, binds and owns foreground reader with A. | First eligible A starts a reader. This assumes an owner independent of A's session. | Same cold cost and ownership requirement. A warm reader may survive a gap. |
| Simultaneous starts or joins, repeat A, B joins | One fixed-port winner. Compatible joiners register then exit. One ID per live project, A and B in one picker. Winner owns unscoped reads. Losing a race can require retry. | Same sharing, but two A sessions need distinct ownership records for one ID. B needs its own. A failed join cannot claim readiness. | Same. Rejoin before expiry can retain the ID. Expiry must spare a renewed project and listener. |
| Two A sessions, one exits, B active | Role exits change nothing. Explicitly registered A and B remain. | A and B remain on the same reader. | Both remain. No grace period starts for A yet. |
| Last A exits while B stays | Both remain until server stop or invalidation. | Remove automatic A. B and reader stay. | A remains until its own deadline, then only B. B activity must not extend A. |
| Last session exits, then restart | Manual reader and links persist indefinitely. | Close automatic reader when no manual obligation remains. Next launch needs fresh registration. | Stop after bounded grace without manual obligations. After expiry refresh IDs and links. |
| Quiet session, abrupt session death or orphaned reader | No session tracking or idle expiry. An unattended reader can keep serving both. | Retain quiet live sessions. Detect death within a bound and release only abandoned ownership. Stop an unowned automatic reader. | Detect death before starting grace. Stop an unowned reader after grace. Polling tabs must not renew access. |
| Manual A already serving, B requested | Explicit B joins and exits. Manual A owns both until stop. | Only join if B can expire independently. Current 0549 cannot. Leave A running and B unpublished unless explicitly joined. | Same fallback. A must outlive B's grace. A global timer cannot do both jobs. |
| Manual request reaches automatic reader | Current reader recognizes no ownership distinction. | Manual access must survive automatic exits. Ownership transfer or refusal remains open. | Same issue. Grace cannot cancel a manual obligation. |
| Server stopped or killed | All its boards disappear. Explicitly restart and register each again for new links. | Sessions continue without boards. Manual recovery or next eligible launch. In-session restoration unproven. | Same. Grace cannot survive server death. |
| Invalid root, missing reader or failed initial validation | Command fails before binding. Other registrations survive. | Skip publication. Keep unrelated boards and session. Retry manually after repair. | Same. Existing grace deadlines still apply. |
| Moved or replaced A | Confirmed stale A loses its link. B stays. Re-register A and verify a new link. | No silent transfer to replacement. Recheck identity and consent before reuse. | Same. Grace cannot validate a replacement. |
| A links to B's task or file | B content can be read for A's serving lifetime. | Risk lasts while A is served, even after B exits. | A's grace extends this risk past its last exit. |
| Slow validation or unavailable data | CLI can stall. Repeats can delay A reads. B has a separate worker. | Bound waiting. Withhold readiness, preserve session and verify again or use manual recovery. | Same. Warm reuse still needs validation. |
| Cancel during admission or lose the reply | A surviving cold-start child can finish validation and serve A after cancellation. Only a join needs a live waiter to add A. Losing the reply after insertion can leave A reachable. Retry can recover its ID. | Account for the pending child and any late registration. Stop an unneeded child or release only the cancelled claim if others still need the reader. A timeout cannot prove removal. | Same cleanup, including late publication. Failed launches cannot silently earn grace. |
| Unrelated, incompatible or full listener | Failed admission leaves listener running. Existing valid boards normally survive. Explicit free port available. | Skip new access. No eviction, forced stop or automatic port change. | Same. Retained idle projects also consume slots. |
| Custom page on free or occupied port | A valid override on a free port starts a foreground single-project reader. Original routes only, no shared picker or joins. Occupied port fails. | Skip overrides, including inherited ones. Keep manual owner and page untouched. | Same. No automatic lifetime for custom serving. |
| Manual fallback, default port later free | `--port 0` starts an independent reader. Reuse its printed number. A later default start can serve A twice. | No cross-port discovery. A default reader could duplicate manual A. Only the automatic one may stop on exit. | Same duplication risk. Automatic copy may also persist through grace. |
| Effort and reversal | Lowest effort. Explicit exposure, manual startup and shutdown. | High. Disable future participation and release live automatic registrations and readers safely. | Higher. Also handle renewal races, drain grace periods and accept longer exposure. |

## Why these cases matter

- **Ownership.** Both projections require an owner that outlives the starting A
  session. That owner must keep B available after A exits and have authority to
  stop the reader after the last session exits (Active) or the last grace period
  expires (Idle), provided no manual obligation remains. Who can do this remains
  unresolved. Both public runtimes use `spawnSync`. The waiting parent cannot run
  ordinary JavaScript renewal timers. Reader shutdown and probe disconnect handling
  do not track role death.
  Simply detaching a reader risks orphans. Pages poll automatically, so requests cannot
  measure human activity. See `codex/fkit.mjs:302–318`, `claude/fkit-claude.sh:635`,
  `bin/fkit-board.mjs:1024–1025,1179–1185,1339–1361`, `vendor/aiboard/index.html:438`.
- **Reuse.** The bundled adapter checks a pinned digest. Joining requires matching
  protocol, install path, reader, dashboard and page bytes. Even an identical copy
  elsewhere can fail. The bind loser has no automatic retry if the winner disappears.
  `--aiboard` takes precedence over nonempty `FKIT_AIBOARD`. Overrides reread the file
  on page load. Separate ports mean independent origins, IDs, pickers and owners.
  See `bin/fkit-board.mjs:91–123,688–693,903–984,1080–1092,1243–1309`,
  `docs/board.md:16–31,54–63,99–107`.
- **Startup cost.** Every attempt validates locally in a worker with the installation's
  dashboard before binding. Joining adds an identity probe and server validation even
  for repeats. The first uncached read scans files and checks status again. Nominal
  timers are 30 s for the dashboard, 35 s per worker call including queue time, 3 s
  each for handshake and identity probes, 36 s for server registration and 37 s for
  the client after upgrade. They overlap. Synchronous reads and shutdown can extend
  waits. These values give neither measured latency nor an overall bound. Waiting for
  the foreground command to finish would block role startup. See
  `bin/fkit-board.mjs:56,363–384,502–515,625–631,666–732,769–778,834–868,924–979,1251–1309`.
- **Existing boards.** A repeat queues on A's worker. A deadline stops that worker
  and rejects its pending reads. Recovery waits for worker exit. A busy page can use
  a separate identity probe. B retains its worker but shares process limits. Picker
  listing filters known stale entries without rescanning. Inconclusive checks can
  leave entries in place. Replacement can retire A before the new admission succeeds.
  See `bin/fkit-board.mjs:649–664,708–806,834–882`, `docs/board.md:105–112`.
- **Concurrency and cancellation.** On a cold start the child validates A, seeds
  the registry with A and then attempts to listen. No waiting client is required.
  If the launcher gives up during validation, a surviving child can still bind.
  On a join, same-identity requests share validation. Root reservations guard
  against competing replacements. Adding a project requires one live waiter at
  insertion. The server sends the ID afterward. Disconnection then leaves no
  rollback or session expiry. See `bin/fkit-board.mjs:809–875,930–983,1129–1131,1179–1185,1257–1296`.
- **Capacity.** Admission counts projects plus reservations against 32. A separate
  32-worker ceiling includes retiring workers. Limits of 16 apply separately to upgrade
  sockets, pending registration identities and outstanding calls per project. Identity
  probes are bounded separately. Unvisited obsolete projects can occupy slots. Role
  exits release none today. Repeats usually reuse a slot but can fail under load.
  See `bin/fkit-board.mjs:625–633,708–732,745–778,814–875,909–925`.

## Open decisions for Lead

1. Which project consent, access lifetime and linked-data boundary are acceptable?
2. Is bounded best-effort readiness enough? Waiting for verified data before interaction
   conflicts with responsive startup during failures.
3. How should manual and automatic ownership coexist in both directions? Crash recovery
   guarantees and any idle duration remain undecided.

Keep eligibility independent of the menu. Both automatic options overlap with 0555
(bare launch) and 0382 (fresh explicit role). Neither adds a dependency on those tasks
or 0145 (menu coverage). Future command replacement (0444) and reader retirement
(0467) would need to account for approved behavior. No placement or dependency changes.
See `ai-agents/sprints/backlog.md:216,403,461,484,551` and
`ai-agents/knowledge-base/decisions/adr-058-the-read-only-board-reader-ships-to-every-fkit-user-as-fkit-board-ahead-of-the-merge.md:101–107`.

**Decision — scope active sessions only.** Lead presented the findings, tradeoffs and conditional recommendation
and requested explicit go/no-go via the owner form at 2026-12-17 09:26:29 UTC.
On 2026-12-17 the owner requested a separate brief in Sprint 15 and withheld
implementation approval. Keep 0554 unstarted until the owner separately approves
auto-start and the implementation works and has been verified.
Return incomplete, missing, declined or cancelled outcomes via Lead for owner disposition
regardless of dashboard status. See `ai-agents/sprints/sprint-15.md:14–26` and
`ai-agents/tasks/done/0553-investigate-automatic-ai-board-availability-at-fkit-startup/brief.md:20–40,44–58`.
