"""Exercise the actual launcher and the Markdown artifacts read by existing projects."""
import concurrent.futures
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "hermes"))
from records import OPS, docs, run
from records.store import Store


class Records(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.project = Path(self.temp.name)
        self.ai = self.project / "ai-agents"
        (self.ai / "sprints").mkdir(parents=True)
        self.wiki = self.ai / "wiki-vault/index.md"
        self.wiki.parent.mkdir()
        self.wiki.write_text("[Brief](../tasks/backlog/0001-first/brief.md)\n")
        self.counter = 0

    def do(self, op, data, role="producer", key=None):
        self.counter += 1
        return run(self.project, role, op, data, key or str(self.counter))

    def cli(self, op, role, key, data):
        return subprocess.run([str(ROOT / "bin/fkit"), "record", op, "--role", role, "--request-id", key],
                              input=json.dumps(data), cwd=self.project, text=True, capture_output=True)

    @staticmethod
    def brief(slug="first", **extra):
        return dict(title="Test " + slug, slug=slug, owner="fkit-coder", context="Why", build="What",
                    verification="Read the output", **extra)

    def sprint(self, n):
        return self.do("sprint-create", dict(number=str(n), title="Goal", goal="Ship it"))["board"]

    def test_workflow_and_reader(self):
        files = self.do("task-create", self.brief(), key="t1")
        self.assertEqual(self.do("task-create", self.brief(), key="t1"), files)
        with self.assertRaisesRegex(ValueError, "already used"):
            self.do("task-create", self.brief("second"), key="t1")
        path = self.project / files["path"]
        self.assertEqual([k for k in path.read_text().splitlines() if k.startswith("## ")], [
            "## ID", "## Sprint", "## Priority", "## Status", "## Owner", "## Context", "## What to build",
            "## Verification steps", "## Notes"])
        s1, s2 = self.sprint(1), self.sprint(2)
        self.do("sprint-status", dict(board=s1, status="in-progress"))
        self.do("task-assign", dict(task="0001", board=s1))
        self.do("task-status", dict(task="0001", status="blocked", reason="Awaiting input"), "coder")
        self.assertIn("🚧 Blocked — Awaiting input", path.read_text())
        self.assertIn("🚧 Blocked — Awaiting input", (self.project / s1).read_text())
        archive = self.do("sprint-done", dict(board=s1))
        self.assertIn("➡️ Moved to [Sprint 2](../sprint-2.md) — priority 1", (self.project / archive["board"]).read_text())
        self.assertIn("## Sprint\nSprint 2", path.read_text())
        self.assertIn("➡️ Moved to [Sprint 2](sprint-2.md)", (self.ai / "sprints/backlog.md").read_text())
        self.do("sprint-cancelled", dict(board=s2, reason="Scope changed"))
        self.assertIn("## Sprint\nBacklog", path.read_text())
        link = self.ai / "knowledge-base/report.md"
        link.parent.mkdir(exist_ok=True)
        link.write_text("[Brief](../tasks/backlog/0001-first/brief.md#context)\n"
                        "```\n[Original](../tasks/backlog/0001-first/brief.md)\n```\n")
        asset = path.parent / "asset.dat"
        asset.write_bytes(b"example")
        (self.project / "ai-agents/tasks/backlog/0001-first/plan.md").write_text(
            "Brief: ai-agents/tasks/backlog/0001-first/brief.md\n")
        result = self.do("task-done", dict(task="0001"))
        dest = self.project / result["path"]
        self.assertFalse(path.exists())
        self.assertIn("✅ Done (agent-closed — not owner-verified)", dest.read_text())
        self.assertIn("done/0001-first", dest.with_name("plan.md").read_text())
        self.assertEqual(dest.with_name("asset.dat").read_bytes(), b"example")
        self.assertIn("done/0001-first/brief.md#context", link.read_text())
        self.assertIn("[Original](../tasks/backlog/", link.read_text())
        self.assertIn("tasks/backlog", self.wiki.read_text())
        board = self.ai / "sprints/backlog.md"
        check = subprocess.run(["bash", str(ROOT / "claude/skills/fkit-status/dashboard.sh"), str(board)],
                               cwd=self.project, capture_output=True, text=True)
        self.assertEqual(check.returncode, 0, check.stderr)
        self.assertNotIn("drift disagreement", check.stdout)

    def test_parallel_creation_and_journal(self):
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            futures = [pool.submit(self.cli, "task-create", "producer", str(i), self.brief("task-" + str(i)))
                       for i in range(4)]
            results = [f.result() for f in futures]
        self.assertTrue(all(r.returncode == 0 for r in results), [r.stderr for r in results])
        self.assertEqual(sorted(json.loads(r.stdout)["task"] for r in results), ["0001", "0002", "0003", "0004"])
        import records.store as store
        original = store.atomic
        def fail(path, data):
            if path.name == "brief.md":
                raise OSError("simulated interruption")
            original(path, data)
        with mock.patch.object(store, "atomic", fail), self.assertRaises(OSError):
            self.do("task-cancelled", dict(task="0001", reason="De-scoped"), key="close")
        result = self.do("task-cancelled", dict(task="0001", reason="De-scoped"), key="close")
        self.assertIn("(agent-closed — not owner-verified)", (self.project / result["path"]).read_text())
        with self.assertRaises(ValueError):
            self.do("task-done", dict(task="0002"), "coder")
        with self.assertRaises(ValueError):
            self.do("task-create", self.brief("../escape"))
        with self.assertRaises(ValueError):
            self.do("fingerprint", {"path": "ai-agents/wiki-vault/index.md"})

    def test_legacy_edit_rank_and_archival(self):
        s1 = self.sprint(1)
        tasks = [self.do("task-create", self.brief(name, board=s1, placement="Owner requested append"))
                 for name in ("one", "two")]
        board = self.project / s1
        board.write_text(board.read_text().replace("| P1 |", "| 1 *(old rank rationale)* |"))
        self.do("sprint-rank", {"board": s1, "order": ["0002", "0001"], "authority": "Owner in this session"})
        path = self.project / tasks[0]["path"]
        self.assertIn("## Priority\n2", path.read_text())
        path.write_text(path.read_text().replace("## ID\n0001", "## ID\n0001\n\n> Historical allocation note"))
        sha = self.do("fingerprint", {"path": tasks[0]["path"]})["sha256"]
        self.do("task-edit", {"task": "0001", "expected_sha256": sha, "title": "New name",
                              "sections": {"Verification steps": "Inspect the new rows"}})
        self.assertIn("New name", board.read_text())
        with self.assertRaisesRegex(ValueError, "changed"):
            self.do("task-edit", {"task": "0001", "expected_sha256": sha, "title": "Overwritten"})
        self.do("sprint-edit", {"board": s1, "expected_sha256": hashlib.sha256(board.read_bytes()).hexdigest(),
                                "title": "Scheduled", "note": "Owner revised goal"})
        self.assertTrue(board.read_text().startswith("# Sprint 1 — Scheduled"))
        epic = self.project / tasks[1]["path"]
        epic.write_text(epic.read_text() + "\n## Slices\n| Slice | Status | Task |\n|---|---|---|\n"
                        "| One | 🔄 In progress | [First](../0001-one/brief.md) |\n")
        path.write_text(path.read_text() + "\n## Parent / Epic\n[Parent](../0002-two/brief.md)\n")
        board.write_text(board.read_text() + "\n## First task\n**Brief:** `0001-one`\n**Status:** 🔄 In progress\n")
        self.do("task-done", {"task": "0001"})
        self.assertIn("| One | ✅ Done (agent-closed — not owner-verified) |", epic.read_text())
        self.assertIn("**Status:** ✅ Done (agent-closed", board.read_text())
        with self.assertRaises(ValueError):
            self.do("task-done", {"task": "0001"})
        run(self.project, "producer", "task-done", {"task": "0001"}, "owner-verified-test", owner_verified=True)
        self.assertIn("| One | ✅ Done |", epic.read_text())
        readme = self.project / "README.md"
        readme.write_text("[Sprint](ai-agents/sprints/sprint-1.md)\n")
        self.do("sprint-cancelled", {"board": s1, "reason": "Rescheduled"})
        self.assertEqual(readme.read_text(), "[Sprint](ai-agents/sprints/cancelled/sprint-1.md)\n")

    def test_tracked_move_and_recovery_after_move(self):
        git = lambda *args: subprocess.run(["git", *args], cwd=self.project, check=True, capture_output=True)
        git("init", "-q")
        r = self.do("task-create", self.brief())
        git("add", "--", "ai-agents")
        git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "-qm", "fixture")
        original = Store.apply
        def interrupted(store, journal, **options):
            original(store, journal, **options)
            if not options.get("check_only"):
                raise OSError("simulated exit after rename")
        with mock.patch.object(Store, "apply", interrupted), self.assertRaises(OSError):
            self.do("task-done", {"task": r["task"]}, key="finish")
        with self.assertRaises(ValueError):
            self.do("resume", {}, "coder", key="finish")
        finish = self.do("resume", {}, key="finish")
        self.assertTrue((self.project / finish["path"]).is_file())
        self.assertIn(finish["path"].encode(), git("ls-files").stdout)
        self.assertNotIn(r["path"].encode(), git("ls-files").stdout)

    def test_brief_scaffold_and_legacy_worklog(self):
        path = self.ai / "knowledge-base/PROJECT.md"
        path.parent.mkdir()
        scaffold = ROOT / "claude/scaffold"
        path.write_bytes((scaffold / "ai-agents/knowledge-base/PROJECT.md").read_bytes())
        agents = self.project / "AGENTS.md"
        agents.write_bytes((scaffold / "AGENTS.md").read_bytes() + b"\nOwner instruction.\n")
        self.do("project", {"title": "Example", "sections": {k: "Project content" for k in docs.LAYOUTS["project"]},
                            "overview": "An example project.", "expected_sha256": hashlib.sha256(path.read_bytes()).hexdigest()})
        self.assertNotIn("fkit:uninitialized", path.read_text())
        self.assertIn("An example project.", agents.read_text())
        self.assertIn("Owner instruction.", agents.read_text())
        r = self.do("task-create", self.brief())
        log = (self.project / r["path"]).with_name("worklog.md")
        log.write_text("# Owner work log\n\n## Original observations\nA useful observation.\n")
        self.do("worklog", {"task": r["task"], "entries": {"Progress": "Tested."}}, "coder")
        self.assertIn("A useful observation.", log.read_text())
        self.assertIn("## Progress\nTested.", log.read_text())

    def test_project_overview_cli(self):
        path = self.ai / "knowledge-base/PROJECT.md"
        path.parent.mkdir()
        original = (ROOT / "claude/scaffold/ai-agents/knowledge-base/PROJECT.md").read_bytes()
        agents = self.project / "AGENTS.md"
        placeholder = "_One-paragraph overview of this project — fill in._"
        heading = "## Project Overview\n"
        prose = "Owner prose.\n\n## Other guidance\nKeep this.\n"
        cases = [
            ("one", heading + f"  {placeholder}  \n" + prose, True,
             heading + "An example project.\n" + prose),
            ("zero", heading + prose, True, None),
            ("multiple", heading + (placeholder + "\n") * 2 + prose, True, None),
            ("missing-heading", prose, False, None),
            ("duplicate-heading", heading + placeholder + "\n" + heading + prose, False, None),
            ("omitted", prose, True, None),
        ]
        for name, body, succeeds, expected_agents in cases:
            with self.subTest(name=name):
                path.write_bytes(original)
                agents.write_bytes(body.encode())
                data = dict(title="Example", sections={k: "Project content" for k in docs.LAYOUTS["project"]},
                            expected_sha256=hashlib.sha256(original).hexdigest())
                if name != "omitted":
                    data["overview"] = "An example project."
                result = self.cli("project", "producer", name, data)
                self.assertEqual(result.returncode == 0, succeeds, result.stdout + result.stderr)
                if succeeds:
                    self.assertTrue(path.read_bytes().startswith(b"# Example\n"))
                else:
                    self.assertIn("Expected exactly one ## Project Overview heading", result.stdout + result.stderr)
                    self.assertEqual(path.read_bytes(), original)
                self.assertEqual(agents.read_bytes(), (expected_agents or body).encode())

    def test_validation_preserves_existing_records(self):
        r = self.do("task-create", self.brief())
        path = self.project / r["path"]
        self.do("task-status", dict(task="0001", status="in-progress"), "coder")
        before = path.read_bytes()
        with self.assertRaises(ValueError):
            self.do("task-status", dict(task="0001", status="done"), "lead")
        with self.assertRaisesRegex(ValueError, "slug"):
            self.do("task-create", self.brief("../escape"))
        with self.assertRaisesRegex(ValueError, "fence"):
            self.do("task-create", dict(self.brief("broken"), context="```\nunterminated"))
        with self.assertRaises(ValueError):
            self.do("task-assign", dict(task="0001", board="done/sprint-1.md"))
        self.assertEqual(before, path.read_bytes())
        self.assertTrue(self.wiki.exists())
        (self.ai / "knowledge-base").symlink_to(self.wiki.parent, target_is_directory=True)
        with self.assertRaisesRegex(ValueError, "symlink"):
            self.do("fingerprint", dict(path="ai-agents/knowledge-base/index.md"))
        self.assertFalse((self.project / ".fkit/records/pending.json").exists())

    def test_adr_lifecycle_and_branch_review(self):
        data = dict(title="Decision", slug="decision", status="proposed", deciders="Owner",
                    sections={k: "Initial proposal" for k in docs.LAYOUTS["adr"]})
        r = self.do("adr", data, "architect")
        path = self.project / r["path"]
        d = dict(number="001", expected_sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                 sections={"Decision": "Owner selected the approach."}, status="accepted")
        self.do("adr-update", d, "architect")
        self.assertIn("- **Status:** accepted", path.read_text())
        with self.assertRaisesRegex(ValueError, "proposed"):
            self.do("adr-update", dict(number="001", expected_sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                                       sections={"Decision": "Changed"}), "architect")
        subprocess.run(["git", "init", "-q", "-b", "test/review"], cwd=self.project, check=True)
        review = self.do("review", {"scope": "src/app.py", "status": "in-review", "findings": []}, "reviewer")
        self.assertEqual(review["path"], "ai-agents/sprints/reviews/test-review.md")
        self.do("review", {"residuals": [{"name": "Limit", "what": "Fixed size", "why": "Owner chose it",
                                          "reopen": "Larger input"}]}, "coder")
        self.assertIn("Re-raise only if: Larger input", (self.project / review["path"]).read_text())

    def test_decomposition_allocates_and_links_in_one_change(self):
        batch = {"briefs": [self.brief("api"), self.brief("ui", depends_on=["api"])]}
        result = self.do("task-create-many", batch, key="batch")
        self.assertEqual(self.do("task-create-many", batch, key="batch"), result)
        self.assertEqual([b["task"] for b in result["briefs"]], ["0001", "0002"])
        second = self.project / result["briefs"][1]["path"]
        self.assertIn("- **Depends on:** [0001](../0001-api/brief.md)", second.read_text())
        broken = {"briefs": [self.brief("worker"), self.brief("client", depends_on=["missing-task"])]}
        with self.assertRaises(ValueError):
            self.do("task-create-many", broken)
        self.assertEqual(len(list((self.ai / "tasks/backlog").glob("*/brief.md"))), 2)

    def test_documents_and_ledger(self):
        task = self.do("task-create", self.brief())["path"]
        def fields(kind):
            return {k: "Evidence for " + k for k in docs.LAYOUTS[kind]}
        for kind in ("project", "architecture", "evaluation", "design", "adr", "coder-handoff"):
            data = dict(title="Example", sections=fields(kind))
            if kind in ("design", "adr", "evaluation"):
                data["slug"] = "example"
            if kind == "adr":
                data.update(deciders="Owner", status="accepted")
            if kind == "coder-handoff":
                data["task"] = task
            r = self.do(kind, data, OPS[kind][0][0])
            content = (self.project / r["path"]).read_text()
            self.assertIn("## " + docs.LAYOUTS[kind][0], content)
            if kind == "adr":
                self.do("adr-correct", dict(number="001", expected_sha256=hashlib.sha256(content.encode()).hexdigest(),
                                            anchor="Evidence for Context", site="Context", kind="drift", note="New fact"),
                        "architect")
        self.do("plan", {"task": task, "text": "  exact plan\n"}, "lead")
        self.do("plan-review", {"task": task, "record": "===PLAN-REVIEW RECORD BEGIN===\nX\n===PLAN-REVIEW RECORD END===",
                                "presented": "12:01 UTC", "decision": "Approved"}, "coder")
        self.do("worklog", {"task": task, "entries": {"Verification evidence": "Passed."}}, "coder")
        self.assertEqual((self.project / task).with_name("plan.md").read_bytes(), b"  exact plan\n")
        findings = [dict(id="R1", round="1", severity="low", location="app.py:12", claim="fix | case")]
        responses = [dict(id="R1", verdict="CORRECT", classification="Defect", action="Fixed", status="✅ done")]
        self.do("review", dict(task=task, findings=findings, coverage="Codex unavailable — offline"), "reviewer")
        self.do("review", dict(task=task, responses=responses, status="closed-out"), "coder")
        with self.assertRaises(ValueError):
            self.do("review", dict(task=task, findings=findings), "coder")
        ledger = (self.project / task).with_name("review.md").read_text()
        self.assertIn("Status: closed-out", ledger)
        self.assertIn("fix \\| case", ledger)
        self.assertIn("| R1 | CORRECT |", ledger)
        prompt = self.do("review-prompt", {"text": "Exact prompt\n"}, "adversarial-reviewer")
        self.assertEqual((self.project / prompt["path"]).read_text(), "Exact prompt\n")


if __name__ == "__main__":
    unittest.main()
