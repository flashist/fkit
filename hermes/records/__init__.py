"""Shared file operations used by the launcher and by installed Hermes role skills."""
import argparse
import json
from pathlib import Path
import re
import sys

from . import documents as docs
from . import tasks
from .markdown import line, string
from .store import Store, digest, require


ROLES = tuple(json.loads((Path(__file__).resolve().parents[1] / "plugin/team.json").read_text()))
PRODUCER = ("producer",)
ARCHITECT = ("architect",)
DRIVERS = ("lead", "coder")
REVIEWERS = ("reviewer", "adversarial-reviewer")
WRITERS = tuple(r for r in ROLES if r not in ("wiki", "adversarial-reviewer"))

# All callers discover the same field names and role ownership through "describe".
OPS = {
    "task-create": (PRODUCER, "title slug owner context build verification", "notes board placement depends_on blocks"),
    "task-create-many": (PRODUCER, "briefs", ""),
    "task-edit": (PRODUCER, "task expected_sha256", "sections title depends_on blocks"),
    "task-status": (WRITERS, "task status", "reason"),
    "task-assign": (PRODUCER, "task board", ""),
    "task-done": (PRODUCER, "task", ""),
    "task-cancelled": (PRODUCER, "task reason", ""),
    "sprint-create": (PRODUCER, "number title goal", "ranking"),
    "sprint-edit": (PRODUCER, "board expected_sha256", "title goal note"),
    "sprint-status": (PRODUCER, "board status", ""),
    "sprint-rank": (PRODUCER, "board order authority", ""),
    "sprint-done": (PRODUCER, "board", "overrides"),
    "sprint-cancelled": (PRODUCER, "board reason", ""),
    "project": (PRODUCER, "title sections", "overview expected_sha256"),
    "architecture": (ARCHITECT, "title sections", "slug expected_sha256"),
    "design": (ARCHITECT, "title slug sections", "date expected_sha256"),
    "evaluation": (ARCHITECT, "title slug sections", "date expected_sha256"),
    "adr": (ARCHITECT, "title slug status deciders sections", ""),
    "adr-update": (ARCHITECT, "number expected_sha256", "sections status"),
    "adr-correct": (ARCHITECT, "number expected_sha256 anchor site kind note", ""),
    "plan": (DRIVERS, "task text", "expected_sha256"),
    "plan-review": (DRIVERS, "task record presented decision", ""),
    "worklog": (("coder", "lead"), "task entries", ""),
    "review": (("reviewer", "coder"), "", "task scope status coverage findings responses residuals"),
    "coder-handoff": (("reviewer",), "task title sections", "expected_sha256"),
    "review-prompt": (REVIEWERS, "text", ""),
}


FIELD_HELP = {
    "task-create": {"owner": ["fkit-" + r for r in ROLES], "board": "Live sprint filename, or omit for Backlog.",
                    "placement": "Required for a named sprint. Supply the merit rationale for its dated addendum."},
    "task-create-many": {"briefs": "Array of task-create fields in dependency order. Later entries may refer to an earlier slug."},
    "task-edit": {"sections": ["Owner", "Context", "What to build", "Verification steps", "Notes", "Parent / Epic"]},
    "task-status": {"status": ["backlog", "in-progress", "blocked"], "reason": "Required for blocked."},
    "sprint-create": {"number": "Numeric sprint identity with optional letter suffix.", "ranking": ["ranked", "unranked"]},
    "sprint-status": {"status": ["backlog", "in-progress"]},
    "sprint-rank": {"order": "Ordered array of every task ID on the board.", "authority": "Record the owner's dated ruling and channel."},
    "sprint-done": {"overrides": "Optional object keyed by task ID; each entry supplies board and reason."},
    "review": {"task": "Task ID or brief path. Omit only for an explicitly resolved branch ledger.",
               "coverage": "Canonical state, then ' — ' and this round's evidence."},
}


def describe(actor, name=None):
    ops = {}
    for key, (roles, needed, extra) in OPS.items():
        if actor not in roles or name and name != key:
            continue
        info = dict(required=needed.split(), optional=extra.split())
        if key in FIELD_HELP:
            info["fields"] = FIELD_HELP[key]
        if key in docs.LAYOUTS:
            info["sections"] = docs.LAYOUTS[key]
        if key == "worklog":
            info["entries"] = docs.WORKLOG
        if key == "review":
            info.update(findings=["id", "round", "severity", "location", "claim"],
                        responses=["id", "verdict", "classification", "action", "status"],
                        residuals=["name", "what", "why", "reopen"])
        ops[key] = info
    require(ops or not name, f"Unknown or unavailable operation for {actor}: {name}")
    return ops


def run(root, actor, op, payload, request_id=None, *, owner_verified=False):
    require(actor in ROLES and isinstance(payload, dict), "Expected a role and JSON object")
    if op == "describe":
        return describe(actor, payload.get("operation"))
    s = Store(root)
    if op == "fingerprint":
        path = line(payload.get("path"))
        require(path == "AGENTS.md" or path.startswith("ai-agents/"), "Expected a project document")
        body = s.read(path)
        return dict(path=path, sha256=digest(body.encode()))
    if op == "resume":
        require(not payload, "Resume uses the original request ID without fields")
        return s.resume(actor, line(request_id, "request ID"), owner_verified)
    require(not owner_verified or actor == "producer" and op in
            ("task-done", "task-cancelled", "sprint-done", "sprint-cancelled"),
            "Owner verification applies only to a producer close")
    spec = describe(actor, op)[op]
    keys = set(payload)
    missing = set(spec["required"]) - keys
    unknown = keys.difference(spec["required"], spec["optional"])
    require(not missing and not unknown, f"{op}: missing {sorted(missing)}, unknown {sorted(unknown)}")
    require(re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._:-]{0,127}", line(request_id, "request_id")),
            "Use a short stable request_id for this change and reuse it for retries")
    d = payload

    def plan():
        if op == "task-create":
            return tasks.create_brief(s, d, ROLES)
        if op == "task-create-many":
            briefs = d["briefs"]
            require(isinstance(briefs, list) and briefs, "Supply a nonempty briefs list")
            required, optional = OPS["task-create"][1:]
            for entry in briefs:
                require(isinstance(entry, dict) and set(required.split()) <= set(entry) and
                        not set(entry).difference(required.split(), optional.split()), "Invalid task-create fields in batch")
            return {"briefs": [tasks.create_brief(s, entry, ROLES) for entry in briefs]}
        if op == "task-edit":
            return tasks.edit_brief(s, d, ROLES)
        if op == "task-status":
            return tasks.set_status(s, d)
        if op == "task-assign":
            return tasks.assign(s, d)
        if op in ("task-done", "task-cancelled"):
            return tasks.close_task(s, d, op == "task-cancelled", owner_verified)
        if op == "sprint-create":
            return tasks.create_sprint(s, d)
        if op == "sprint-edit":
            return tasks.edit_sprint(s, d)
        if op == "sprint-rank":
            return tasks.rank_sprint(s, d)
        if op.startswith("sprint-"):
            return tasks.change_sprint(s, d, op, owner_verified)
        if op == "adr":
            return docs.decision(s, d)
        if op == "adr-update":
            return docs.update_decision(s, d)
        if op == "adr-correct":
            return docs.correct_decision(s, d)
        if op in docs.LAYOUTS:
            return docs.document(s, d, op)
        if op == "review":
            return docs.ledger(s, d, actor)
        if op == "review-prompt":
            path = ".fkit/tmp/" + digest(request_id.encode()) + "-adversarial-prompt.md"
            string(d["text"])
            s.create(path, d["text"])
            return dict(path=path)
        return docs.artifacts(s, d, op)

    return s.run(op, actor, request_id, d, plan, owner_verified)


def main(args):
    cli = argparse.ArgumentParser(prog="fkit record", description="Apply one role-owned operation to this project's Markdown records.")
    cli.add_argument("operation", choices=["describe", "fingerprint", "resume", *OPS])
    cli.add_argument("--role", choices=ROLES, required=True)
    cli.add_argument("--request-id", help="Stable ID for this change; reuse on retry")
    cli.add_argument("--owner-verified", action="store_true", help="Producer close performed personally by the owner")
    cli.add_argument("--input", help="JSON file, or - for stdin", default="-")
    ns = cli.parse_args(args)
    try:
        if ns.input == "-":
            raw = "" if sys.stdin.isatty() and ns.operation == "describe" else sys.stdin.read()
        else:
            raw = Path(ns.input).read_text()
        value = run(Path.cwd(), ns.role, ns.operation, json.loads(raw or "{}"), ns.request_id, owner_verified=ns.owner_verified)
        print(json.dumps(value, ensure_ascii=False))
    except (ValueError, KeyError, TypeError, OSError) as exc:
        raise SystemExit(f"fkit record: {exc}")
