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

## Running it

Run `fkit board` in the folder holding `ai-agents/`. Open the printed project URL and leave
that terminal running. In another terminal, run `fkit board` in a second project. It prints
that project's URL and exits. The **Project** picker updates in open tabs every few seconds.
Matching folder names have short IDs beside them. Choosing a project changes only that tab.
You can reload or reopen either URL. Board/Sprints and sprint filter preferences are scoped
to the project. The Backlog and task numbers always belong to the project you're viewing.

Repeat launches, including through symlinks, return the same link. Only projects you explicitly
open are registered. Ctrl+C in the first terminal stops the server and clears all registrations.
After restarting, run the command again for each project and use the new URLs.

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

The bundled page gets the picker and read-only controls without changing the file on disk.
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

## What it listens on, and what it accepts

The listener binds **`127.0.0.1` only**. With the bundled page, each project has a random
`/p/<id>/` URL. Its `api/board`, `api/tasks/<id>`, `api/sprints/<id>` and `api/check`
are relative to that URL. The picker reads only IDs and names from `/api/projects`.
`/`, `/index.html` and the unprefixed APIs stay with the first project. Unknown project
links return 404. All routes are read-only and refuse methods other than GET.
The reader answers only requests whose `Host` names `localhost`, an IP address, or the address it
listens on (case and port ignored). Any other host name gets `403` and a JSON error with no board data;
a request with no `Host` gets `400` (HTTP/1.1, from Node itself) or `403` (HTTP/1.0).

**Use trusted projects on a trusted machine.** All boards share one browser origin. Anyone who
can reach the local listener can read them, including paths and worklogs. A separate CLI-only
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
- Each project reads in its own worker. If a read stalls, switch projects or wait for a later
  poll. If a status probe fails, the page keeps its last good board. The next request
  retries the probe. A timed-out worker must exit before
  that project can recover. If it stays stuck or the server reaches its 32-worker limit,
  start another server on a free port or restart your own server.

## What it writes: nothing

**The reader writes nothing to disk.** Registrations and cached boards live in memory.
The browser may save view preferences in local storage. The reader uses its own installed
files and runs fkit's own
`claude/skills/fkit-status/dashboard.sh select-active`, which is the project's **one** implementation
of the sprint-status grammar. `fkit board` runs before fkit's update check and project setup, so it
does not touch `.claude/` or `.fkit/` either.

## How it ships

`install.sh` puts the reader at `bin/fkit-board.mjs` and the copied page at `vendor/aiboard/` in the
install folder (`~/.local/share/fkit` by default), beside `claude/`. The reader is interim.
Task `0444` moves `fkit board` to fkit's built-in board, and task `0467` retires
this reader (ADR-058 §6).
