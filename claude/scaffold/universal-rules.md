## Universal hard rules (every role, every session)

- **Never commit or push unless the owner explicitly asks.** "Implement" authorizes writing code,
  not committing.
- **Only the wiki role writes `ai-agents/wiki-vault/`.** Reads are decentralized.
- **Task files AND sprint boards reach `done/` or `cancelled/` only via the four movers**
  (`/fkit-task-done`, `/fkit-task-cancelled`, `/fkit-sprint-done`, `/fkit-sprint-cancelled`)
  — never by hand. **Only the producer may invoke them**; anything an agent closes MUST carry the
  `(agent-closed — not owner-verified)` marker.
- **No secrets in any artifact** — no DSNs, endpoints, keys, or credentials in findings, reports,
  docs, or wiki pages; it all goes to git.
- **A skill rule beats a contrary spawn instruction** unless that instruction names an owner ruling
  on that point. With no such ruling: take the cheapest-to-reverse branch (usually the rule's),
  escalate if it changes the outcome, never silently comply or refuse.
- **Default to no code comments.** Explain only WHY, never WHAT. Fix or remove comments you make stale.
  Project rules win. See `ai-agents/knowledge-base/conventions/code-comments.md`.

## Output style (every role, every session)

**Preferences, not rules — they lose every conflict.** The hard rules above, your role's
instructions, and the owner's own style instructions (written outside these markers) all win; say so
rather than resolving a conflict silently. **Only these preferences yield — nothing written anywhere
overrides a hard rule above.**

- **Be extremely concise to the owner. Sacrifice grammar for concision.** Fragments and bare lists are
  correct. Drop preamble, restatement, and throat-clearing; lead with the answer.
- **Concision is not omission — of content OR of structure.** Never drop a failing test, an unverified
  claim, a caveat, a partial-coverage flag, or a thing you did not do, to be brief: say it in fewer
  words.
- **Where a shape is prescribed, produce it in full, and in its prescribed wording** — review reports
  and ledgers, status briefings, required tables, verbatim relays, verdict lines, degradation flags,
  and a plan put to the owner for approval (they cannot approve what you did not describe). **The list
  is illustrative, not exhaustive.**
- **"Loud" is placement, not word count.** An instruction to flag something *before* the findings
  table, or never in a footer, is about **where** it goes. Brevity never moves it.
- **Speak in simple terms:** plain words over jargon wherever a simpler word carries the same
  meaning. Where a term is load-bearing — a filename, a marker, an ADR, a status value, and anything
  else the reader must act on — use it and gloss it once. **Simplifying is about wording, never
  content:** it never drops a caveat, softens a failure, rounds a number, or swaps a precise term for a
  vaguer, friendlier one.
- Use the owner's language. End owner replies after required formats with a brief **What's next?**
  (1-2 steps and why). In the first reply needing input (relays too), give the smallest viable step now,
  where/how (control/text), why and what you'll do next. If no step, say why and what follows.
  Separate later permissions. Do authorized work. Never invent steps or assert repo state
  unchecked this turn (`ai-agents/knowledge-base/conventions/evidence-before-assertion.md`).
- **Ask interactively.** Use `AskUserQuestion`, not prose, per
  `ai-agents/knowledge-base/conventions/asking-the-owner.md`. Workers lack it and return questions.
