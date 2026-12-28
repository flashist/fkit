# The web board

`fkit board` starts a **read-only** web board. It adapts the shipped
[aiboard](https://github.com/flashist/aiboard) page in memory to show one project's
`ai-agents/` tasks and sprints as clickable cards. **Each project's own tree stays the single
store** until that project moves
to the built-in board (see [Roadmap](../README.md#roadmap)), after which this reader retires
([ADR-052](../ai-agents/knowledge-base/decisions/adr-052-aiboard-merges-into-fkit-as-its-built-in-board-the-single-store-for-tasks-and-sprints.md);
it began as Track 1 of
[ADR-051](../ai-agents/knowledge-base/decisions/adr-051-one-store-for-tasks-aiboard-is-the-gated-destination-the-reader-is-the-interim.md),
and ships to every fkit user per
[ADR-058](../ai-agents/knowledge-base/decisions/adr-058-the-read-only-board-reader-ships-to-every-fkit-user-as-fkit-board-ahead-of-the-merge.md)).

## Automatic access preference

**Automatic serving is limited to macOS Codex CLI 0.177.4.** A saved
preference of `on` alone grants no access. Manual `fkit board`
remains available independently on trusted machines.

Run `fkit settings` to see the physical checkout, preference and source.
Use `fkit settings --auto-board off` or `fkit settings --auto-board on` before or
after setup. Add `--root PATH` to select a different physical checkout. Paths containing
links are refused, even before `..`. The choice applies to all roles and both runtimes.
It is independent of manual serving, language and model configuration.

The local file `.fkit/auto-board` accepts exactly `on` or `off` with an optional
final newline. Absence defaults to on. Repair malformed, linked or unreadable state
before saving. In Git, untrack the preference and make sure the `.fkit/` ignore rule
takes effect. Removing local state restores the default.

### Session limits

The launcher checks the preference after setup and again before joining or rejoining.
If a check fails, times out or finds the preference off, that launch skips automatic
access. There is no live watcher. Exit existing sessions to end their access. Manual
registrations last until the foreground server or controller stops.

Bare `fkit` and explicit role launches qualify only for top-level interactive sessions
in initialized projects, excluding the adversarial reviewer. Setup, first-time onboarding and handoff,
nested sessions, workers, headless calls, previews, custom boards and ambiguous
or linked roots cannot qualify. The greeting adds no board link, prompt or tab.

The Codex observer requires the original launcher and live CLI in the same physical
checkout. It checks the CLI's newly opened session journal by file identity and reads
bounded chunks in a disposable process. It does not search history or store or relay
message text. Codex must confirm a successful text-only turn with matching user and
assistant records and a nonempty final message. Tool calls, forms, failures,
interruptions and unexpected records before confirmation stop the attempt.
A banner or Stop hook cannot grant access. Claude and other versions stay manual.

A text-only role greeting can qualify with trusted or skipped hooks. The board
observer leaves trust unchanged and does not inspect Codex configuration.
If a Stop hook blocks an answer, Codex continues the same turn. The observer
waits for a new answer and native completion. Codex can still complete a turn
after a hook error, so board access does not prove that every hook succeeded.

The first join has a single 45-second deadline, including retries. Only sessions
that joined successfully can start a new attempt after losing access. The launcher must
answer liveness checks every two seconds, independent of page reads. On disconnect
the reader drops that claim. Lost liveness expires within ten seconds on a scheduling
host. OS suspension or uninterruptible I/O can delay cleanup. A surviving launcher
and CLI retry with fresh checks after a reader failure. Killing the launcher ends its
claim even if the CLI survives. Losing the last claim removes that link unless a
manual registration remains. A replacement registration gets a new link.

When a manual reader starts first, its terminal owns the server. If an automatic reader
starts first, the first manual command stays open as controller. Stopping that
controller clears manual registrations while live automatic sessions can continue.
Manual registrations are never replayed after a restart.

### The early Lead link

After a completed, visible, nonempty text-only greeting, Lead is instructed to check
once at the start of its reply to your next message. A successful check can produce
a clickable **AI Board** link to this checkout. An empty, interrupted, uncertain or
tool-using greeting skips the lookup entirely. A later qualifying turn can still
activate automatic access. No unsolicited reply or later link retry follows.

The check has 1.5 seconds including helper startup. It never starts, joins or renews
a board or opens a browser. If you answer quickly, the board may still be starting.
A disabled preference, busy reader, interruption, missing evidence or failed check
also means silent omission. Only this launcher's live registration counts, even when
another session or a manual command serves the same checkout. A completed rejoin
before the check can supply a new link. A restart during verification invalidates it.

A separate CLI-only connection matches the run using two distinct hashes kept on
its live registration. Local programs are trusted. The lookup checks the original
path and both directory identities, reads the public project page, board and health
report, then checks the same registration again. It gets no extra read access.
Timing and exact display depend on Lead following its instructions. The link can
expire immediately after verification, even before display. FKit keeps it out of
project records. Native session history can retain chat and tool results.

## Running it

Run `fkit board` in the folder holding `ai-agents/`. Open the printed project URL and leave
that terminal running. In another terminal, run `fkit board` in a second project. It prints
that project's URL and exits. The **Project** picker updates in open tabs every few seconds.
Matching folder names have short IDs beside them. Choosing a project changes only that tab.
You can reload or reopen either URL. Board/Sprints and sprint filter preferences are scoped
to the project. The Backlog and task numbers always belong to the project you're viewing.

Project root aliases share a link while the project stays registered. The picker also
includes projects from eligible automatic sessions. Ctrl+C in the first manual terminal
clears all manual registrations. If that terminal started the server, the server stops
and surviving sessions can reconnect with new links. If automatic serving started first,
projects with live automatic sessions keep their links and the other links expire.
To restore manual access, run the command again in each project.

```
fkit board                                      # start or join on port 8585
fkit board --port 9000                          # start or join on another port
fkit board --port 0                             # start on a free port
fkit board --port 0 --aiboard /path/to/aiboard/web/index.html
fkit board --root <other-project>               # another fkit-using project's ai-agents/
fkit board --bench                              # snapshot cost on this project's tree
fkit board --help                               # these options, then exit
```

An unknown option prints help and exits non-zero. The reader needs [Node.js](https://nodejs.org)
(tested on Node 24). Without
`node` on your `PATH` it says so and exits. An fkit installed before `fkit board` existed answers
"not a role" — run `fkit update` first.

In a checkout of this repo, the same reader runs over fkit's own tree:

```
npm run board                                   # fkit's own ai-agents/
npm run board -- --port 9000
FKIT_AIBOARD=/path/to/aiboard/web/index.html npm run board
node bin/fkit-board.mjs --bench                 # snapshot cost at this repo's real corpus
npm run board -- --root <other-project> --port 9001
```

## Which page it serves

It serves aiboard's `index.html`, chosen in this order: `--aiboard`, then `FKIT_AIBOARD`, then fkit's
own copy in [`vendor/aiboard/`](../vendor/aiboard/README.md), taken unmodified from a named aiboard
commit (the README there names it). A path you give that is not a readable file is an error: it
**exits non-zero naming all three**, rather than falling back to another page. No aiboard checkout is
needed anywhere.

A running server keeps the reader, bundled page and dashboard bytes from startup.
Restart to use an updated install. The bundled page gets the picker and read-only controls without changing the file on disk.
Either override rereads your file on each page load, so reload to see edits. It serves the
original bytes on the single-project routes. Use only pages you trust. Overrides cannot
join a shared reader or accept joins. Use a free port.

## Which tree it reads

With no `--root` it reads **the folder you run it in**, and refuses — exit non-zero, naming what is
missing — if that folder has no `ai-agents/tasks/` and `ai-agents/sprints/`. It does not walk up to a
parent folder. `--root <path>` reads that project's `ai-agents/` instead, still read-only, with the
same checks; it **never falls back to fkit's own tree**. A tree whose boards cannot be read (a
permission error) is refused the same way, naming the unreadable directory. A relative path resolves
from where you run it — under `fkit board` that is your folder, under `npm run board` it is fkit's
checkout. The startup banner prints the tree it is serving, marked `(--root)` when you named it.

- **fkit's own `dashboard.sh` reads every tree; the project's copy is never run.** So the board shows
  *this* fkit's reading of the project's sprint status. If the project's fkit files are older, its own
  `/fkit-status` may read some boards differently — the banner adds a `note` line saying so whenever
  the project carries a `dashboard.sh` of its own, which every fkit project does.
- `/api/check` also returns `warnings` — e.g. two board files that map to the same board id, where
  one would otherwise silently shadow the other. A warning does not flip `ok`.

### Project data limits

Use real directories and single-link regular files inside `ai-agents/`. The reader
refuses symlinks and hard-linked data, including labels, briefs, worklogs and archived
sprints. Restore safe files and refresh. The reader trusts the local filesystem and
cannot guard against hostile mounts or deliberate inode reuse.

Each read allows 100,000 directory entries, 8 MiB per data file, 64 MiB of captured
input and 16 MiB of encoded output. Open sprint names must be unambiguous.
The dashboard accepts up to 8 MiB of framed input with 64 KiB per field and
rejects embedded NUL bytes. Oversized reads fail locally. Reduce the input and retry.
The listener allows 64 MiB of outstanding output and 64 routed connections,
at most half of each for one project. It closes connections after one request.

Link verification gets lower priority. Its four lookup sockets are separate from
the 48 control sockets within the overall limit of 160 connections. Until request
headers arrive, a new connection under pressure can displace an incomplete request.
The public reads require an idle project and leave room for other work at each check.
Including existing usage, they allow up to 24 routed connections and 16 MiB per
project, 48 connections and 48 MiB overall. Later competing work can still fill
that space. A cancelled lookup may require a fresh reader worker. Queued ordinary
reads keep their order and deadlines while the old worker exits.

## What it listens on, and what it accepts

The listener binds **`127.0.0.1` only**. With the bundled page, each project has a random
`/p/<id>/` URL. Its `api/board`, `api/tasks/<id>`, `api/sprints/<id>` and `api/check`
are relative to that URL. The picker reads only IDs and names from `/api/projects`.
On a manually started reader, `/`, `/index.html` and the unprefixed APIs stay with the
first project and return 404 if it disappears. An automatically started reader always
returns 404 on those routes. Unknown project links return 404. All routes are read-only and refuse methods other than GET.
The reader answers only requests whose `Host` names `localhost`, an IP address, or the address it
listens on (case and port ignored). Any other host name gets `403` and a JSON error with no board data;
a request with no `Host` gets `400` (HTTP/1.1, from Node itself) or `403` (HTTP/1.0).

**Use trusted projects on a trusted machine.** All boards share one browser origin. Anyone who
can reach the local listener can read project names, paths, cards, briefs and worklogs without authentication. A separate CLI-only
HTTP Upgrade checks fresh challenges and a matching install and reader fingerprint before
sending the project path. This excludes browser registration and accidental joins to other
services. Local programs are trusted. The exchange cannot authenticate a user or executable.

## Recovery

- Use the same install and port to join. If a different service, older reader, updated install
  or custom page occupies the port, the command exits non-zero and leaves it running.
  Choose `--port 0` or restart your own reader. To join a server started on a free port,
  pass its printed port number on later launches.
- Moving or replacing a project or its `ai-agents/` directory can invalidate its link. Run
  `fkit board` again from the intended tree. Directory checks guard against ordinary moves.
  They cannot isolate hostile files or prevent every race during a read.
- Each project reads in its own Node process. If a read stalls, switch projects or wait for a later
  poll. If a status probe fails, the page keeps its last good board. The next request
  retries the probe. A timed-out reader must exit before
  that project can recover. If it stays stuck or the server reaches its 32-reader limit,
  start another server on a free port or restart your own server.

## What it writes: nothing

**The reader writes nothing to disk.** Registrations and cached boards live in memory.
The browser may save view preferences in local storage. The reader uses its own installed
files and runs fkit's own
`claude/skills/fkit-status/dashboard.sh select-framed v1`, which is the project's **one** implementation
of the sprint-status grammar. `fkit board` runs before fkit's update check and project setup, so it
does not touch `.claude/` or `.fkit/` either.

## How it ships

`install.sh` puts the reader at `bin/fkit-board.mjs` and the copied page at `vendor/aiboard/` in the
install folder (`~/.local/share/fkit` by default), beside `claude/`. The reader is interim.
Task `0444` moves `fkit board` to fkit's built-in board, and task `0467` retires
this reader (ADR-058 §6).
