"""Render fkit documents and apply changes only within the owning role's fields."""
from datetime import date
from pathlib import Path
import re
import subprocess

from .markdown import cell, line, prose, section, sections, slug, string, visible_lines
from .store import digest, require
from .tasks import task


KB = "ai-agents/knowledge-base"
LAYOUTS = {
    "project": ("Overview", "Domain & context", "Architecture", "Conventions & constraints", "Links"),
    "architecture": ("Overview and purpose", "System context and external dependencies",
                     "High-level architecture", "Runtime topology and deployment", "Data model and state",
                     "Key flows", "Build, run and test", "Cross-cutting concerns", "Conventions and decisions",
                     "Risks and open questions"),
    "design": ("Goal & context", "Constraints & scope", "Proposed design", "Interfaces & contracts",
               "Data & state", "Control & data flow", "Alternatives considered", "Impact & risks",
               "Testing strategy", "Open questions"),
    "evaluation": ("Problem and constraints", "Approaches", "Comparison", "Recommendation", "Main tradeoff"),
    "adr": ("Context", "Decision", "Options considered", "Consequences", "Related"),
    "coder-handoff": ("Context", "Changes to make", "Do NOT change", "Validation / acceptance criteria"),
}
WORKLOG = ("Progress", "Owner-decision log", "Problems encountered", "Lessons learned", "Open questions",
           "Review ledger", "Verification evidence", "Verification steps", "Files touched", "Residuals and deferrals",
           "Recommended follow-up tasks", "Commit state")
FINDINGS = "Reviewer findings"
RESPONSE = "Coder response"
RESIDUALS = "Accepted residuals (shared, do-not-re-litigate)"
COLUMNS = {FINDINGS: ("#", "Round", "Sev", "Location", "Claim"),
           RESPONSE: ("#", "Verdict", "Defect / Frontier", "Action", "Status")}


def sibling(s, key, filename):
    path = Path(task(s, key))
    require(path.name == "brief.md", "Task-keyed artifacts require a task folder")
    return str(path.with_name(filename))


def validate_fields(fields, names, partial=False):
    require(isinstance(fields, dict) and fields and set(fields) <= set(names),
            "Supported sections: " + ", ".join(names))
    if not partial:
        require(set(fields) == set(names), "Missing sections: " + ", ".join(k for k in names if k not in fields))


def replace_section(body, key, value):
    rows, start, end = sections(body, key)
    rows[start:end] = [prose(value, key) + "\n\n"]
    return "".join(rows)


def append_section(body, key, addition):
    rows, _, end = sections(body, key)
    tail = "".join(rows[end:])
    return "".join(rows[:end]).rstrip() + "\n" + addition.rstrip() + "\n" + ("\n" + tail if tail else "")


def put_document(s, path, title, fields, names, *, expected=None, metadata=""):
    old = s.read(path, "")
    require(not s.path(path).exists() or expected == digest(old.encode()),
            f"Updating {path} requires expected_sha256 from the version you read")
    scaffold = path == KB + "/PROJECT.md" and old.startswith("<!-- fkit:uninitialized")
    validate_fields(fields, names, partial=bool(old and not scaffold))
    if old and not scaffold:
        body = old
        headings = {row.rstrip() for _, row in visible_lines(body.splitlines())}
        for key, val in fields.items():
            if "## " + key in headings:
                body = replace_section(body, key, val)
            else:
                body = body.rstrip() + "\n\n" + section(key, val)
        if title and not metadata:
            lines = body.splitlines(keepends=True)
            top = next((i for i, row in visible_lines(lines) if row.startswith("# ")), None)
            require(top is not None, f"Missing title in {path}")
            lines[top] = "# " + line(title) + "\n"
            body = "".join(lines)
    else:
        body = "# " + line(title) + "\n\n" + metadata + "\n".join(section(k, fields[k]) for k in names)
    s.put(path, body)
    return dict(path=path)


def document(s, d, kind):
    title = d.get("title", kind.capitalize())
    if kind == "project":
        path = KB + "/PROJECT.md"
    elif kind == "architecture":
        suffix = "-" + slug(d["slug"]) if "slug" in d else ""
        path = KB + "/architecture" + suffix + ".md"
    elif kind == "coder-handoff":
        path = sibling(s, d["task"], "coder-handoff.md")
    else:
        prefix = "eval" if kind == "evaluation" else "design"
        day = date.fromisoformat(d["date"]) if "date" in d else date.today()
        path = f"{KB}/reports/{day}-{prefix}-{slug(d['slug'])}.md"
    result = put_document(s, path, title, d["sections"], LAYOUTS[kind], expected=d.get("expected_sha256"))
    if kind == "project" and "overview" in d:
        target = "AGENTS.md"
        old = s.read(target)
        rows, start, end = sections(old, "Project Overview")
        placeholder = "_One-paragraph overview of this project — fill in._"
        indexes = [i for i in range(start, end) if rows[i].strip() == placeholder]
        if len(indexes) == 1:
            rows[indexes[0]] = prose(d["overview"]) + "\n"
            s.put(target, "".join(rows))
        else:
            s.notes.append("AGENTS.md already has an owner-written overview; preserved it")
    return result


def decision_files(s):
    found = {}
    for p in sorted(s.path(KB + "/decisions").rglob("*")):
        if not p.is_file() or not p.name.lower().startswith("adr-"):
            continue
        m = re.fullmatch(r"adr-([0-9]{3,})-.+\.md", p.name, re.I)
        require(m, f"Malformed ADR filename: {p.name}")
        n = int(m[1])
        require(n not in found, f"Duplicate ADR number {n}")
        found[n] = str(p.relative_to(s.root))
    return found


def decision(s, d):
    found = decision_files(s)
    n = f"{max(found, default=0) + 1:03d}"
    path = f"{KB}/decisions/adr-{n}-{slug(d['slug'])}.md"
    status = line(d["status"])
    require(re.fullmatch(r"proposed|accepted|deprecated|superseded by ADR-[0-9]{3,}", status), "Invalid ADR status")
    metadata = f"- **Status:** {status}\n- **Date:** {date.today()}\n- **Deciders:** {line(d['deciders'])}\n\n"
    return put_document(s, path, f"ADR-{n}: {line(d['title'])}", d["sections"], LAYOUTS["adr"], metadata=metadata)


def update_decision(s, d):
    files = decision_files(s)
    path = files.get(int(line(d["number"])))
    require(path, "Unknown ADR")
    body = s.read(path)
    require(digest(body.encode()) == d["expected_sha256"], "ADR changed; read it again")
    rows = body.splitlines(keepends=True)
    end = next((i for i, row in enumerate(rows) if row.startswith("## ")), len(rows))
    indexes = [i for i, row in enumerate(rows[:end]) if row.startswith("- **Status:**")]
    require(len(indexes) == 1, "Missing or ambiguous ADR status")
    i = indexes[0]
    old = rows[i].split("**Status:**", 1)[1].strip().lstrip("`").lower()
    proposed = old.startswith("proposed")
    require("status" in d or "sections" in d, "Supply changed status or sections")
    if "status" in d:
        new = line(d["status"])
        valid = new in ("proposed", "accepted", "deprecated")
        replacement = re.fullmatch(r"superseded by ADR-([0-9]{3,})", new)
        if replacement:
            successor = files.get(int(replacement[1]))
            require(successor and successor != path, "Record the successor ADR first")
        require(valid or replacement, "Invalid ADR status")
        require(proposed or new == "deprecated" or replacement, "Use adr-correct for accepted decision text")
        rows[i] = "- **Status:** " + new + "\n"
        body = "".join(rows)
    if "sections" in d:
        require(proposed, "Only proposed decision text can be revised in place")
        validate_fields(d["sections"], LAYOUTS["adr"], partial=True)
        for key, value in d["sections"].items():
            body = replace_section(body, key, value)
    s.put(path, body)
    return dict(path=path)


def correct_decision(s, d):
    found = decision_files(s)
    path = found.get(int(line(d["number"])))
    require(path, "Unknown ADR")
    body = s.read(path)
    require(d.get("expected_sha256") == digest(body.encode()), "ADR changed; read it again")
    anchor = string(d["anchor"])
    pattern = re.compile(r"^" + re.escape(anchor) + r"(?=\n|$)", re.M)
    require(len(list(pattern.finditer(body))) == 1, "Quote a unique complete passage ending on the corrected line")
    marker = {"drift": "⚠️", "reversal": "⛔"}.get(d["kind"])
    require(marker, "Choose drift or reversal")
    indent = re.match(r"^ *", anchor.splitlines()[-1])[0]
    note = f"{indent}> {marker} {date.today()} — {line(d['note'])}\n"
    body = pattern.sub(lambda match: match[0] + "\n\n" + note.rstrip("\n"), body, count=1)
    rows = body.splitlines(keepends=True)
    existing = next((i for i, row in enumerate(rows) if row.startswith("- **Corrections:**")), None)
    if existing is None:
        i = next((i for i, row in enumerate(rows) if row.startswith("- **Deciders:**")), None)
        require(i is not None, "Cannot identify ADR metadata")
        while i + 1 < len(rows) and rows[i + 1].startswith("  "):
            i += 1
        rows.insert(i + 1, f"- **Corrections:** {date.today()} — {line(d['site'])}. ⚠️ drift; ⛔ reversal.\n")
    else:
        i = existing + 1
        while i < len(rows) and rows[i].startswith("  "):
            i += 1
        rows.insert(i, f"  {date.today()} — {line(d['site'])}.\n")
    s.put(path, "".join(rows))
    return dict(path=path)


def artifacts(s, d, op):
    path = sibling(s, d["task"], {"plan": "plan.md", "plan-review": "plan-review.md",
                                  "worklog": "worklog.md"}[op])
    old = s.read(path, "")
    if op == "plan":
        body = d["text"]
        string(body, "verbatim approved plan")
        require(not old or old == body or digest(old.encode()) == d.get("expected_sha256"),
                "Replacing an approved plan requires its current expected_sha256")
    elif op == "plan-review":
        block = string(d["record"])
        require(block.startswith("===PLAN-REVIEW RECORD BEGIN===") and block.endswith("===PLAN-REVIEW RECORD END==="),
                "Supply the complete plan-review record")
        attempts = [int(row[1]) for row in re.finditer(r"^## Attempt (\d+)\b", old, re.M)]
        prefix = old or "# Plan review\n"
        body = prefix + ("\n" if prefix.endswith("\n") else "\n\n") + f"## Attempt {max(attempts, default=0)+1} — {date.today()}\n\n"
        body += block + "\nPresented: " + line(d["presented"]) + "\nOwner decision: " + line(d["decision"]) + "\n"
    else:
        entries = d["entries"]
        validate_fields(entries, WORKLOG, partial=True)
        body = old or f"# Worklog — {Path(path).parent.name}\n\n" + "\n".join(f"## {h}\n" for h in WORKLOG)
        for h in WORKLOG:
            if h in entries:
                if not any(row.rstrip() == "## " + h for _, row in visible_lines(body.splitlines())):
                    body = body.rstrip() + "\n\n## " + h + "\n"
                body = append_section(body, h, prose(entries[h]))
    s.put(path, body)
    return dict(path=path)


def review_path(s, d):
    if "task" in d:
        return sibling(s, d["task"], "review.md"), task(s, d["task"])
    result = subprocess.run(["git", "symbolic-ref", "--quiet", "--short", "HEAD"], cwd=s.root,
                            capture_output=True, text=True)
    require(result.returncode == 0, "Detached HEAD: supply an explicit task for this ledger")
    branch = result.stdout.strip()
    name = re.sub("[^a-z0-9]+", "-", branch.lower()).strip("-")
    return f"ai-agents/sprints/reviews/{slug(name)}.md", branch


def append_ledger_row(body, heading, row):
    lines, start, end = sections(body, heading)
    headers = [i for i in range(start, end) if
               tuple(c.strip().casefold() for c in lines[i].strip().strip("|").split("|")) ==
               tuple(c.casefold() for c in COLUMNS[heading])]
    require(headers, f"Cannot identify the {heading} table")
    insert = headers[-1] + 1
    require(insert < end and re.fullmatch(r"[| :\-\s]+", lines[insert]), f"Missing {heading} separator")
    insert += 1
    while insert < end and lines[insert].lstrip().startswith("|"):
        insert += 1
    lines.insert(insert, row + "\n")
    return "".join(lines)


def ledger(s, d, actor):
    path, target = review_path(s, d)
    body = s.read(path, "")
    require(any(k in d for k in ("scope", "coverage", "status", "findings", "responses", "residuals")),
            "Supply the ledger change to record")
    if "findings" in d and d["findings"]:
        require("coverage" in d, "Record this round's coverage and evidence with its findings")
    if not body:
        body = (f"# Review — {Path(path).parent.name if 'task' in d else target}\n\nTask: {target}\n"
                f"File(s) under review: {line(d.get('scope', target))}\nStatus: in-review\n")
        for h, cols in COLUMNS.items():
            body += f"\n## {h}\n| " + " | ".join(cols) + " |\n|" + "---|" * len(cols) + "\n"
        body += f"\n## {RESIDUALS}\n"
    if "scope" in d or "coverage" in d or "status" in d:
        meta = {"scope": "File(s) under review", "coverage": "Coverage", "status": "Status"}
        for key, label in meta.items():
            if key not in d:
                continue
            value = line(d[key])
            require(actor == "reviewer" or key == "status" and value == "closed-out", f"{label} belongs to reviewer")
            if key == "coverage":
                require(re.fullmatch(r"(?:both reviewers measured|reasoning-only second opinion|Codex unavailable)"
                                     r"(?: \(round [0-9]+\))? — .+", value),
                        "Coverage needs the canonical state, an em dash, and supporting evidence")
            if key == "status":
                require(value in ("in-review", "closed-out"), "Invalid ledger status")
            header, sep, rest = body.partition("\n## ")
            pattern = r"(?m)^" + re.escape(label) + r":.*$"
            replacement = label + ": " + value
            if re.search(pattern, header):
                header = re.sub(pattern, lambda _: replacement, header, count=1)
            else:
                header = header.rstrip() + "\n" + replacement + "\n"
            body = header + sep + rest
    for key, heading, role in (("findings", FINDINGS, "reviewer"), ("responses", RESPONSE, "coder")):
        if key not in d:
            continue
        require(actor == role and isinstance(d[key], list), f"{key} requires the {role} role and a list")
        fields = ("id", "round", "severity", "location", "claim") if key == "findings" else (
            "id", "verdict", "classification", "action", "status")
        for data in d[key]:
            require(isinstance(data, dict) and set(data) == set(fields), "Expected row fields: " + ", ".join(fields))
            if key == "findings":
                require(isinstance(data["round"], (int, str)) and re.fullmatch(r"[1-9]\d*", str(data["round"])),
                        "Invalid review round")
                require(data["severity"] in ("low", "medium", "high", "critical"), "Invalid finding severity")
                data = dict(data, round=str(data["round"]))
            else:
                require(data["verdict"] in ("CORRECT", "PARTIALLY CORRECT", "INCORRECT", "INCOMPLETE", "closeout"),
                        "Invalid coder verdict")
                require(data["status"] in ("pending approval", "✅ done", "won't fix (frontier)", "disproven",
                                           "closeout (re-litigation)", "blocked"), "Invalid finding status")
            rid = line(data["id"])
            require(re.fullmatch(r"R[1-9][0-9]*", rid), "Finding ID must be R followed by a positive number")
            rows, lo, hi = sections(body, heading)
            matches = [i for i in range(lo, hi) if re.match(r"^\|\s*" + rid + r"\s*\|", rows[i])]
            require(len(matches) <= 1, f"Duplicate {rid} rows in {heading}")
            row = "| " + " | ".join(cell(data[k]) for k in fields) + " |"
            if matches:
                if key == "findings":
                    require(rows[matches[0]].strip() == row, f"Finding {rid} already exists")
                rows[matches[0]] = row + "\n"
                body = "".join(rows)
            else:
                if key == "responses":
                    finding_rows, first, last = sections(body, FINDINGS)
                    require(any(re.match(r"^\|\s*" + rid + r"\s*\|", r) for r in finding_rows[first:last]),
                            f"Unknown finding {rid}")
                body = append_ledger_row(body, heading, row)
    if "residuals" in d:
        require(isinstance(d["residuals"], list), "Expected residuals list")
        for item in d["residuals"]:
            require(isinstance(item, dict) and set(item) == {"name", "what", "why", "reopen"}, "Invalid residual fields")
            body = append_section(body, RESIDUALS, f"- {line(item['name'])} — What: {line(item['what'])} · "
                                  f"Why (structural): {line(item['why'])} · Re-raise only if: {line(item['reopen'])}")
    s.put(path, body)
    return dict(path=path)
