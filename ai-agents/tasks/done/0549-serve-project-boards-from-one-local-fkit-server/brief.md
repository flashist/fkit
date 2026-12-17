# Serve project boards from one local fkit server

## ID
0549

## Sprint
Sprint 15

## Priority
1

## Status
✅ Done (agent-closed — not owner-verified)

## Owner
fkit-coder

## Context

The owner asked in the 2026-12-12 `fkit lead` session to run the same installed `fkit board` in
different projects and switch between their boards through one local server. Today the first
project occupies the default port. Opening a second project requires choosing another port or stopping
the first server. The owner wants both boards available from the same origin and usable side by side.

[`0412`](../../done/0412-let-the-read-only-board-reader-serve-another-projects-ai-agents-tree-root-flag/brief.md)
added explicit selection of one project root and
[`0536`](../../done/0536-ship-the-read-only-board-reader-to-every-fkit-user-via-fkit-board/brief.md)
shipped the [read-only reader](../../../../docs/board.md) through the installed launcher.
[ADR-052 R5](../../../knowledge-base/decisions/adr-052-aiboard-merges-into-fkit-as-its-built-in-board-the-single-store-for-tasks-and-sprints.md)
recorded the earlier one-project-at-a-time direction. The new direction allows a shared reader and
project picker while each view continues to show one project's own tasks and sprints.

## What to build

- The first default `fkit board` launch from a valid project starts a local reader for it. A later
  default launch from another valid project registers that project with the running reader on the
  same localhost origin and returns its board URL. Repeating a launch for a registered root returns
  the same project URL without creating duplicate picker entries or starting another server.
- Add a project picker that identifies the registered projects and opens the selected project's
  board. Each project link remains usable for the lifetime of the running server, including after
  reload and when opened directly in another tab. Switching projects in one tab leaves the other
  tab's selection independent. Preserve the existing task, sprint and Backlog navigation.
- Register only valid roots explicitly requested by a local CLI invocation. Preserve the existing
  `--root` selection, loopback and host protections, and read-only access. Each project continues to
  read its own files with its own task and sprint identities. An invalid root or an unrelated process
  on the port gets a clear error or instructions without being accepted as a board server. Keep
  explicit `--port` available as a workaround.
- Keep registration in the running server's lifetime. Implicit filesystem discovery, a combined
  Backlog, a shared task database, remote hosting and the writable AIBoard migration are out of scope.

## Verification steps

1. Prepare two valid fkit roots A and B with distinct sprint and Backlog content and the same task ID
   carrying different titles and details. From A, run the installed `fkit board` on the default port.
   From B, run the same command and confirm it returns B's URL on A's origin with a single board
   server listening. Repeat the command from both roots and check that each URL stays stable and the
   picker lists each project once.
2. Open A and B in separate tabs. Use the picker to switch one tab, reload both tabs and open each
   saved URL directly. Check that the other tab's selection stays independent and that task details
   for the overlapping ID, sprint views and Backlog content come from the project in that tab.
3. While the reader is running, try an invalid project root and check for a clear refusal and an
   unchanged picker. Stop the reader and launch again from A. Check that B is absent from the picker
   until B requests registration again. Verify explicit `--root` still selects a valid supplied root.
4. With the board stopped and an unrelated local process on the default port, run `fkit board` and
   check for a clear conflict message or recovery instructions. Confirm the other process keeps running
   and that explicit `--port` still starts a board on an available port.
5. Compare complete before-and-after file manifests for both project roots across the launch and
   navigation checks. Confirm no writes and that the browser board still exposes read-only views.

## Notes

- **Depends on:** nothing
- **Blocks:** nothing
- **On merit:** as ranked
- Launch reuse and the picker form one owner-visible workflow. The implementation plan chooses the
  registration and page integration mechanisms. Future compatibility with the built-in board is
  context for that plan, while `0444` and `0467` remain separate migration work.
