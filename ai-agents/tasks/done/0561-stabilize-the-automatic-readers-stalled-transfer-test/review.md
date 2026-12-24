# Review — 0561

Task: ai-agents/tasks/done/0561-stabilize-the-automatic-readers-stalled-transfer-test/brief.md
File(s) under review: test/board-reader-host.test.js (0561 working tree against HEAD)
Status: closed-out
Coverage: both reviewers measured — Round 1. Build gpt-6.2-sol, primary selected gpt-6.2-sol, independent Codex CLI 0.179.0 reported gpt-6.3-astra (exit 0, untruncated). Primary node -e in-memory probe on Node 24.13.0 returned false for the held write, observed HTTP 200 and EOF, rejected the ended hold and delivered the ordinary body. Loopback listen was denied (EPERM). Leaf node --input-type=commonjs -e passed with four pending drains, both capacity refusals, close release and 7,340,544-byte recovery. Shutdown traced in source. Supplied npm test evidence shows macOS 120.464336083 s against 120 s, idle unverified, Linux 61.271878902 s. CI timing unverified.

## Reviewer findings

| # | Round | Sev | Location | Claim |
|---|---|---|---|---|

## Coder response

| # | Verdict | Defect / Frontier | Action | Status |
|---|---|---|---|---|

Round 1 — both reviewers measured. Zero finding IDs and zero suppressed findings. No fixes. Closeout awaits idle-Mac validation under ADR-057 §D10. The macOS run took 120.464336083 s against 120 s with idle conditions unverified. Linux took 61.271878902 s. CI timing unverified. No waiver approved.

Timing follow-up — 2026-12-24. The owner authorized one additional low-load Mac run and closure within 120 s via the interactive Codex form in Lead chat. [Decision and evidence](worklog.md).

> Разрешаю один дополнительный замер npm test при низкой нагрузке Mac и закрытие 0561, если он уложится в 120 с (рекомендую)

Lead ran `npm test` once on a fresh full copy with matching test and reader hashes and Docker off. The ten seconds immediately before launch averaged 75.3% idle CPU excluding the cumulative sample, meeting Lead’s ≥75% pre-start average criterion. The host’s load during the run is unverified.

The initial macOS and Linux figures above are reporter durations. The additional macOS run exited 0 (1053 passed, 0 failed, 1 skipped). Node `Date.now()` measured **117904 ms** wall time against 120000 ms. The test reporter measured 117584.127167 ms. Local timing gate passed under the owner’s decision. No CI run or waiver. Zero findings and no remaining blocker.

## Accepted residuals

None.
