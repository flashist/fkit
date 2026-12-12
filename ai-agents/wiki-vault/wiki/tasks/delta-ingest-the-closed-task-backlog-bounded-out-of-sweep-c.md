# Delta-ingest the closed tasks bounded out of Sweep C

**Source**: `ai-agents/tasks/done/0380-delta-ingest-the-closed-task-backlog-bounded-out-of-sweep-c/brief.md`
**Status**: done — agent-closed — not owner-verified
**Sprint/Tag**: Backlog · task `0380`

## Goal

Account for closed-task briefs missing from the wiki after Sweep C and record what the sync watermark can establish.

## Key Changes

The 2026-10-24 pass matched 354 closed folder IDs against task-page `**Source**` fields and found 40 missing IDs. It covered all 40 in six pages. The dated estimate of 45 cannot be reconciled item by item because its original list was not retained.

## Outcome

A repeat inventory found zero missing closed IDs in that snapshot. The inventory pass kept its evidence in `ai-agents/wiki-vault/log.md` and left the watermark at `185ac5e`. The watermark tracks a commit window. Checking whether every closed brief has a page still requires an inventory.

## Related

- [[tasks/sweep-c-the-wiki-vault-resyncs-as-one-pass]]
- [[tasks/sprint-8-give-sprints-the-lifecycle-tasks-already-have]]
- [[tasks/add-backlog-board-default-for-unsprinted-task-briefs]]
