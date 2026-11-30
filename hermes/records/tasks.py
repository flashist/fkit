"""Workflow operations over the existing task folders and Markdown sprint boards."""
from datetime import date
from pathlib import Path
import os
import re
import subprocess
from urllib.parse import quote, unquote

from .markdown import LINK, TABLE, Table, cell, line, linked_file, prose, rel, scalar, section, slug, visible_lines
from .store import require


TASKS = "ai-agents/tasks"
SPRINTS = "ai-agents/sprints"
BACKLOG = SPRINTS + "/backlog.md"
OPEN = "🔲 Backlog"
ACTIVE = "🔄 In progress"
MARK = "(agent-closed — not owner-verified)"
CLOSED = ("✅", "⛔", "➡")
DASHBOARD = Path(__file__).resolve().parents[2] / "claude/skills/fkit-status/dashboard.sh"
BACKLOG_BODY = "# Backlog — the default home for unsprinted task briefs\n\nUnscheduled work. Priority is unranked.\n\n" + TABLE


def dashboard(s, mode, *args):
    proc = subprocess.run(["bash", str(DASHBOARD), mode, *args], cwd=s.root,
                          text=True, capture_output=True)
    if proc.returncode == 3:
        return None
    require(proc.returncode == 0, proc.stderr.strip() or f"dashboard {mode} failed")
    return proc.stdout.strip()


def board_path(s, key):
    if key in (None, "Backlog", "backlog.md", BACKLOG):
        return BACKLOG, "Backlog"
    key = line(key, "board basename")
    name = key.removeprefix(SPRINTS + "/")
    require(re.fullmatch(r"[\w.-]+\.md", name), "Use a live sprint board basename, e.g. sprint-2.md")
    path = SPRINTS + "/" + name
    s.read(path)
    identity = dashboard(s, "identity", path)
    require(identity and identity != "Backlog", f"Unresolved sprint identity in {path}")
    return path, identity


def task_files(s):
    for name in s.edits:
        if name.startswith(TASKS + "/") and name.endswith("/brief.md") and not s.path(name).exists():
            yield name
    for board in ("backlog", "done", "cancelled"):
        directory = s.path(f"{TASKS}/{board}")
        if directory.exists():
            for item in sorted(directory.iterdir()):
                if item.name.startswith("."):
                    continue
                if item.is_dir() or item.suffix.lower() == ".md":
                    path = item / "brief.md" if item.is_dir() else item
                    yield str(path.relative_to(s.root))


def task(s, key, live=True):
    key = line(key, "task")
    matches = []
    for path in task_files(s):
        p = Path(path)
        name = p.parent.name if p.name == "brief.md" else p.stem
        if key in (path, str(p.parent) if p.name == "brief.md" else path, name, name.partition("-")[0],
                   name.partition("-")[2]):
            matches.append(path)
    require(len(matches) == 1, f"Task {key!r} resolved to {len(matches)} records")
    path = matches[0]
    require(not live or path.startswith(TASKS + "/backlog/"), f"Task already archived: {path}")
    s.read(path)
    return path


def dependency_notes(s, path, notes, data):
    for key, label in (("depends_on", "Depends on"), ("blocks", "Blocks")):
        if key not in data:
            continue
        items = data[key]
        require(isinstance(items, list) and all(isinstance(v, str) for v in items), f"{key} must be a list of tasks")
        links = []
        for item in items:
            other = task(s, item, live=False)
            require(other != path, "A task cannot depend on or block itself")
            identity = scalar(s.read(other), "ID")
            link = f"[{identity}]({rel(other, path)})"
            require(link not in links, f"Duplicate {key} task {identity}")
            links.append(link)
        prefix = "- **" + label + ":"
        rows = notes.splitlines()
        indexes = [i for i, raw in visible_lines(rows) if raw.startswith(prefix)]
        require(len(indexes) <= 1, f"Ambiguous {label} declarations")
        value = prefix + "** " + (", ".join(links) if links else "nothing")
        if indexes:
            rows[indexes[0]] = value
        else:
            if rows == ["—"]:
                rows.clear()
            rows.append(value)
        notes = "\n".join(rows)
    return notes


def next_id(s):
    ids = set()
    for path in task_files(s):
        p = Path(path)
        folder = p.parent.name if p.name == "brief.md" else p.stem
        match = re.match(r"^(\d{4})-", folder)
        if match:
            value = match[1]
        else:
            raw = s.read(path, "")
            if not re.search(r"(?m)^## ID\s*$", raw):
                continue
            value = scalar(raw, "ID")
        require(re.fullmatch(r"[0-9]{4}", value) and value not in ids, f"Invalid or duplicate task ID {value}")
        ids.add(value)
    n = max(map(int, ids), default=0) + 1
    require(n <= 9999, "Task ID range exhausted")
    return f"{n:04d}"


def table(s, board):
    return Table(s.read(board, BACKLOG_BODY if board == BACKLOG else None))


def points_to(ref, board, path):
    links = LINK.findall(ref)
    if not links:
        return False
    targets = [os.path.normpath(os.path.join(os.path.dirname(board), link.partition("#")[0])) for link in links]
    if path not in targets:
        return False
    require(len(targets) == 1, f"Ambiguous references to {path} in {board}")
    return True


def row_for(tab, path, board, required=True):
    rows = [r for r in tab.rows() if points_to(r[4], board, path) and not r[1].startswith("➡")]
    require(len(rows) == 1 if required else len(rows) <= 1, f"Expected one current row for {path} on {board}")
    return rows[0] if rows else None


def active_row(s, path, previous_path=None):
    identity = scalar(s.read(path), "Sprint")
    if identity == "Backlog":
        candidates = [BACKLOG]
    else:
        candidates = [str(p.relative_to(s.root)) for p in s.path(SPRINTS).glob("*.md")
                      if dashboard(s, "identity", str(p.relative_to(s.root))) == identity]
    require(len(candidates) == 1, f"Expected one live board for {identity}")
    board = candidates[0]
    tab = table(s, board)
    row = row_for(tab, path, board, required=not previous_path)
    return board, tab, row or row_for(tab, previous_path, board)


def remember_backlog_rows(tab, rows):
    if not rows:
        return
    history = [tab.lines[r[0]].rstrip() + "\n" for r in rows]
    for row in reversed(rows):
        del tab.lines[row[0]]
        tab.end -= 1
    headings = [i for i, raw in visible_lines(tab.lines) if raw.rstrip() == "## Placement history"]
    require(len(headings) <= 1, "Ambiguous backlog placement history")
    if headings:
        insert = headings[0] + 1
        while insert < len(tab.lines) and not tab.lines[insert].startswith("|"):
            require(not tab.lines[insert].startswith("#"), "Missing placement history table")
            insert += 1
        require(insert < len(tab.lines), "Missing placement history table")
        while insert < len(tab.lines) and tab.lines[insert].startswith("|"):
            insert += 1
        tab.lines[insert:insert] = history
    else:
        tab.lines.extend(["\n## Placement history\n\n", "| Status | Priority | Task | Brief |\n",
                          "|---|---|---|---|\n", *history])


def add_row(s, board, path, title):
    tab = table(s, board)
    require(row_for(tab, path, board, required=False) is None, f"{path} already on {board}")
    ranked_empty = "## Priority\nUnranked" not in s.read(board, BACKLOG_BODY)
    rank = tab.rank(ranked_empty) if board != BACKLOG and "priority" in tab.labels else None
    ref = Path(path).parent.name if path.endswith("/brief.md") else Path(path).stem
    historical = [r for r in tab.rows() if r[1].startswith("➡") and points_to(r[4], board, path)]
    if historical and board == BACKLOG:
        # Backlog is a live index. Keep its former dispositions outside the current status table.
        remember_backlog_rows(tab, historical)
    tab.add(OPEN, f"P{rank}" if rank else "—", title, f"[`{ref}`]({rel(path, board)})")
    s.put(board, str(tab))
    return rank


def create_brief(s, d, roles):
    board, identity = board_path(s, d.get("board"))
    n = next_id(s)
    title = line(d["title"])
    folder = f"{TASKS}/backlog/{n}-{slug(d['slug'])}"
    require(not s.path(folder).exists(), f"Folder already exists: {folder}")
    path = folder + "/brief.md"
    owner = line(d["owner"])
    require(owner.removeprefix("fkit-") in roles and owner.startswith("fkit-"), "Unknown fkit task owner")
    rank = add_row(s, board, path, cell(title))
    fields = {"ID": n, "Sprint": identity, "Priority": str(rank) if rank else "Unscheduled",
              "Status": OPEN, "Owner": owner, "Context": d["context"], "What to build": d["build"],
              "Verification steps": d["verification"], "Notes": dependency_notes(s, path, prose(d.get("notes", "—")), d)}
    if board != BACKLOG:
        merit = prose(d.get("placement"), "sprint placement and merit rationale")
        flag = (f"⚠️ Priority {rank} is append rank, NOT a merit ranking — flagged for owner confirmation."
                if rank else "This sprint is unranked.")
        note = flag + "\n\n" + merit
        fields["Notes"] = fields["Notes"].rstrip() + "\n\n" + note if fields["Notes"] != "—" else note
        s.put(board, s.read(board).rstrip() + f"\n\n## Addendum — task {n} added out of band ({date.today()})\n\n{note}\n")
    s.create(path, "# " + title + "\n\n" + "\n".join(section(k, v) for k, v in fields.items()))
    return dict(task=n, path=path, board=board)


def set_status(s, d):
    path = task(s, d["task"], live=False)
    status = {"in-progress": ACTIVE, "backlog": OPEN}.get(d["status"])
    if d["status"] == "blocked":
        status = "🚧 Blocked — " + cell(d.get("reason"))
    require(status, "Choose backlog, in-progress or blocked. Use the owning mover to close.")
    if not path.startswith(TASKS + "/backlog/"):
        require(path.startswith(TASKS + "/done/") and status.startswith("🚧 Blocked — hand-off incomplete"),
                "Terminal task cannot change status")
        board, tab, row = active_row(s, path, previous_path=path.replace("/done/", "/backlog/", 1))
        brief_status = scalar(s.read(path), "Status")
        require(brief_status.startswith("✅ Done") != row[1].startswith("✅ Done"),
                "Handoff marker requires exactly one landed Done")
        if row[1].startswith("✅ Done"):
            s.put(path, scalar(s.read(path), "Status", status))
        else:
            require(not row[1].startswith(CLOSED), "Cannot replace terminal board status")
            tab.set_cell(row[0], 0, status)
            s.put(board, str(tab))
        return dict(path=path, status=status)
    board, tab, row = active_row(s, path)
    require(not row[1].startswith(CLOSED), "Terminal row cannot change status")
    tab.set_cell(row[0], 0, status)
    s.put(board, str(tab))
    s.put(path, scalar(s.read(path), "Status", status))
    return dict(path=path, status=status)


def relocate_row(s, path, board, tab, row, destination, why=None):
    dest, label = board_path(s, destination)
    require(dest != board, "Task already on destination board")
    rank = add_row(s, dest, path, row[3])
    status = f"➡️ Moved to [{label}]({rel(dest, board)})"
    if rank:
        status += f" — priority {rank}"
    if why:
        status += " — " + cell(why)
    tab.set_cell(row[0], 0, status)
    s.put(board, str(tab))
    if board != BACKLOG and dest != BACKLOG and s.path(BACKLOG).exists():
        backlog = table(s, BACKLOG)
        old = [r for r in backlog.rows() if r[1].startswith("➡") and points_to(r[4], BACKLOG, path)]
        require(len(old) <= 1, f"Ambiguous backlog redirect for {path}")
        if old:
            remember_backlog_rows(backlog, old)
            backlog.add(status, "—", old[0][3], old[0][4])
            s.put(BACKLOG, str(backlog))
    brief = s.read(path)
    for name, val in (("Sprint", label), ("Priority", str(rank) if rank else "Unscheduled"), ("Status", OPEN)):
        brief = scalar(brief, name, val)
    s.put(path, brief)


def assign(s, d):
    path = task(s, d["task"])
    board, tab, row = active_row(s, path)
    require(not row[1].startswith(CLOSED), "Cannot move closed row")
    relocate_row(s, path, board, tab, row, d["board"])
    return dict(path=path)


def repair_links(s, src, dst):
    def moved(name):
        return dst + name[len(src):] if name == src or name.startswith(src + "/") else name
    def documents():
        roots = ["ai-agents"]
        if src.startswith(SPRINTS + "/"):
            roots.extend(["claude", "test"])
            for base in ("AGENTS.md", "CLAUDE.md", "README.md"):
                if s.path(base).is_file():
                    yield base
        for base in roots:
            for parent, dirs, files in os.walk(s.path(base)):
                directory = Path(parent).relative_to(s.root)
                dirs[:] = [d for d in dirs if d != "wiki-vault" and not (Path(parent) / d).is_symlink()]
                for name in files:
                    if name.endswith(".md") and not (Path(parent) / name).is_symlink():
                        yield str(directory / name)

    destinations = re.compile(
        r"(?P<prefix>\]\([ \t]*|^ {0,3}\[[^]\n]+\]:[ \t]*)"
        r"(?P<target><[^>\n]+>|(?:[^()\s]+|\([^()\s]*\))+)"
    )
    for path in documents():
        body = s.read(path)
        future = moved(path)
        if path == future and Path(src).name not in unquote(body):
            continue
        rows = body.splitlines(keepends=True)
        header = True
        def replace_link(match):
            token = match["target"]
            angled = token.startswith("<")
            url = token[1:-1] if angled else token
            location, anchor, fragment = url.partition("#")
            if not location or location.startswith("/") or ":" in location:
                return match[0]
            target = os.path.normpath(os.path.join(os.path.dirname(path), unquote(location)))
            after = moved(target)
            if target == after and path == future:
                return match[0]
            link = rel(after, future)
            if not angled:
                link = quote(link, safe="/-._~!$&'()*+,;=@")
            link += anchor + fragment
            return match["prefix"] + ("<" + link + ">" if angled else link)

        for i, raw in visible_lines(rows):
            if raw.startswith("## "):
                header = False
            quoted = raw.lstrip().startswith(">") and not (i == 2 and raw.startswith("> ## "))
            if quoted or raw.startswith("    ") or re.match(r"^\|\s*R\d+\s*\|", raw):
                continue
            # Inline-code samples and findings are historical evidence.
            spans = re.split(r"(`+[^`\n]*`+)", raw)
            raw = "".join(piece if index % 2 else destinations.sub(replace_link, piece)
                          for index, piece in enumerate(spans))
            if path != future and header and re.match(r"^(?:\*\*)?(Task|Brief|Plan|Worklog)\b[^:]*:", raw):
                raw = raw.replace(src + "/", dst + "/")
            rows[i] = raw
        after = "".join(rows)
        if after != body:
            s.put(path, after)


def inline_status(body, board, path, status):
    rows = body.splitlines(keepends=True)
    current = []
    def update():
        refs = [text.split("**Brief:**", 1)[1].strip() for _, text in current if text.startswith("**Brief:**")]
        name = Path(path).parent.name if path.endswith("/brief.md") else Path(path).stem
        if len(refs) != 1 or not (refs[0].strip("`") == name or points_to(refs[0], board, path)):
            return
        cells = [i for i, text in current if text.startswith("**Status:**")]
        require(len(cells) <= 1, f"Ambiguous task status paragraph in {board}")
        if cells and not rows[cells[0]].startswith("**Status:** ➡"):
            rows[cells[0]] = "**Status:** " + status + "\n"

    for i, text in visible_lines(rows):
        if re.match(r"^#{1,6} ", text):
            update()
            current = []
        current.append((i, text))
    update()
    return "".join(rows)


def update_epic(s, path, status):
    from .markdown import sections
    brief = s.read(path)
    if not any(row.rstrip() == "## Parent / Epic" for _, row in visible_lines(brief.splitlines())):
        return
    rows, lo, hi = sections(brief, "Parent / Epic")
    refs = [url for url in LINK.findall("".join(rows[lo:hi])) if url.endswith("/brief.md")]
    if len(refs) != 1:
        s.notes.append("Could not identify a unique parent epic link; check the parent manually")
        return
    epic = os.path.normpath(os.path.join(os.path.dirname(path), refs[0]))
    require(epic.startswith(TASKS + "/") and epic != path, "Invalid parent epic")
    rows = s.read(epic).splitlines(keepends=True)
    found = []
    columns = []
    for i, row in visible_lines(rows):
        if not row.startswith("|"):
            columns = []
            continue
        cells = re.split(r"(?<!\\)\|", row.strip().strip("|"))
        labels = [c.strip().lower() for c in cells]
        if {"slice", "status"} <= set(labels) and ("task" in labels or "brief" in labels):
            columns = labels
            continue
        if columns and len(cells) == len(columns):
            ref = cells[columns.index("brief" if "brief" in columns else "task")]
            if points_to(ref, epic, path):
                found.append(i)
                cells[columns.index("status")] = " " + status + " "
                rows[i] = "|" + "|".join(cells) + "|\n"
    require(len(found) <= 1, f"Ambiguous child slice in {epic}")
    if found:
        s.put(epic, "".join(rows))
    else:
        s.notes.append(f"No matching slice status row in {epic}")
    if "next slice" in "".join(rows).lower():
        s.notes.append(f"Check the next-slice recommendation in {epic} against the remaining work")


def close_task(s, d, cancelled, owner_verified=False):
    path = task(s, d["task"], live=not owner_verified or cancelled)
    require("/cancelled/" not in path, "Task already cancelled")
    folder = str(Path(path).parent) if path.endswith("/brief.md") else path
    terminal = "cancelled" if cancelled else "done"
    dest = folder.replace(TASKS + "/backlog/", f"{TASKS}/{terminal}/", 1)
    upgrade = dest == folder
    if not upgrade:
        s.relocate(folder, dest)
    qualifier = "" if owner_verified else " " + MARK
    status = "✅ Done" + qualifier
    if cancelled:
        status = f"⛔ Cancelled{qualifier} ({date.today()}) — {cell(d.get('reason'))}"
    previous = scalar(s.read(path), "Status") if upgrade else None
    landed = False
    matched = []
    for p in sorted(s.path(SPRINTS).rglob("*.md")):
        if p.parent.name == "reviews":
            continue
        board = str(p.relative_to(s.root))
        if Path(folder).name not in s.read(board):
            continue
        body = s.read(board)
        if p.parent == s.path(SPRINTS):
            updated = inline_status(body, board, path, status)
            if updated != body:
                s.put(board, updated)
        if not any(line.rstrip() == "## Status" for _, line in visible_lines(body.splitlines())):
            continue
        tab = table(s, board)
        row = row_for(tab, path, board, required=False)
        if row:
            if row[1] == "✅ Done":
                landed = True
            if not upgrade and p.parent != s.path(SPRINTS):
                continue
            require(not row[1].startswith(CLOSED) or upgrade and row[1].startswith("✅ Done"),
                    f"Conflicting terminal row in {board}")
            matched.append(board)
            tab.set_cell(row[0], 0, status)
            s.put(board, str(tab))
    if upgrade:
        require(previous == f"✅ Done {MARK}" or landed and previous.startswith((OPEN, ACTIVE, "🚧 Blocked")),
                "Owner verification requires an agent-closed brief or an open brief with a landed owner-closed row")
    if not matched:
        s.notes.append(f"No status row references {path}")
    body = s.read(path)
    if re.search(r"(?m)^## Status\s*$", body):
        s.put(path, scalar(body, "Status", status))
    else:
        s.notes.append(f"No ## Status field in legacy brief {path}")
    update_epic(s, path, status)
    if not upgrade:
        repair_links(s, folder, dest)
    return dict(path=path.replace(folder, dest, 1), status=status)


def create_sprint(s, d):
    number = line(d["number"])
    require(re.fullmatch(r"[0-9]+[a-z]?", number), "Expected a sprint number, optionally followed by a letter")
    board = f"{SPRINTS}/sprint-{number}.md"
    identity = "Sprint " + number
    for existing in s.path(SPRINTS).rglob("*.md"):
        if existing.parent.name != "reviews":
            require(dashboard(s, "identity", str(existing)) != identity, f"{identity} already exists")
    ranking = d.get("ranking", "ranked")
    require(ranking in ("ranked", "unranked"), "Choose ranked or unranked")
    priority = section("Priority", "Unranked") + "\n" if ranking == "unranked" else ""
    s.create(board, f"# {identity} — {line(d['title'])}\n\n> ## {OPEN} — {date.today()}.\n\n"
             + section("Goal", d["goal"]) + "\n" + priority + TABLE)
    return dict(board=board)


def change_sprint(s, d, operation, owner_verified=False):
    board, identity = board_path(s, d["board"])
    require(board != BACKLOG, "Backlog is a standing board")
    closed = operation in ("sprint-done", "sprint-cancelled")
    cancelled = operation == "sprint-cancelled"
    if closed:
        dest = f"{SPRINTS}/{'cancelled' if cancelled else 'done'}/{Path(board).name}"
        s.relocate(board, dest)
        tab = table(s, board)
        successor = None if cancelled else dashboard(s, "successor", SPRINTS, identity)
        overrides = d.get("overrides", {})
        require(isinstance(overrides, dict) and not (cancelled and overrides), "Invalid carry overrides")
        used = set()
        for row in list(tab.rows()):
            if row[1].startswith(CLOSED):
                continue
            path = linked_file(row[4], board)
            task(s, path)
            key = scalar(s.read(path), "ID")
            require(scalar(s.read(path), "Sprint") == identity, f"Task {key} names a different sprint")
            destination, why = successor, None
            if key in overrides:
                ov = overrides[key]
                require(isinstance(ov, dict) and set(ov) == {"board", "reason"}, "Override needs board and reason")
                destination, why = ov["board"], line(ov["reason"])
                used.add(key)
            relocate_row(s, path, board, tab, row, destination, why)
        require(used == set(overrides), "Override names a task not carried by this sprint")
        label = "⛔ Cancelled" if cancelled else "✅ Done"
        suffix = f" Closed by /fkit-{operation}" + ("" if owner_verified else " " + MARK)
        if cancelled:
            suffix += " — " + line(d.get("reason"))
        elif successor:
            target, title = board_path(s, successor)
            suffix += f". Superseded by [{title}]({rel(target, board)})"
        suffix += "."
    else:
        label = {"backlog": OPEN, "in-progress": ACTIVE}.get(d["status"])
        require(label, "Sprint status must be backlog or in-progress, or use the owning mover")
        suffix = ""
    lines = s.read(board).splitlines(keepends=True)
    require(len(lines) >= 2 and lines[0].startswith("# ") and not lines[1].strip(), "Invalid sprint header")
    marker = f"> ## {label} — {date.today()}.{suffix}\n"
    if len(lines) >= 3 and re.match(r"^> ## (?:🔲|🔄|✅|⛔|🔒)", lines[2]):
        require(not lines[2].startswith(("> ## ✅", "> ## ⛔", "> ## 🔒")), "Board already closed")
        lines[2] = marker
    else:
        lines.insert(2, marker)
    s.put(board, "".join(lines))
    if closed:
        repair_links(s, board, dest)
    return dict(board=dest if closed else board, status=label)


def edit_brief(s, d, roles):
    from .documents import replace_section, validate_fields
    from .store import digest
    path = task(s, d["task"])
    body = s.read(path)
    require(digest(body.encode()) == d["expected_sha256"], "Brief changed; read it again")
    fields = d.get("sections", {})
    require(isinstance(fields, dict), "sections must be an object")
    fields = fields.copy()
    if "depends_on" in d or "blocks" in d:
        from .markdown import sections
        lines, start, end = sections(body, "Notes")
        fields["Notes"] = dependency_notes(s, path, fields.get("Notes", "".join(lines[start:end]).strip()), d)
    require(fields or "title" in d, "Supply a title, dependency change or changed sections")
    if "title" in d:
        rows = body.splitlines(keepends=True)
        require(rows and rows[0].startswith("# "), "Cannot identify brief title")
        oldtitle = rows[0][2:].strip()
        title = line(d["title"])
        board, tab, row = active_row(s, path)
        idx = row[0]
        vals = tab.values(idx)
        col = tab.labels.index("task")
        require(cell(oldtitle) in vals[col] and vals[col].count(cell(oldtitle)) == 1,
                "Cannot identify the old title in the board row")
        vals[col] = vals[col].replace(cell(oldtitle), cell(title), 1)
        tab.lines[idx] = "|" + "|".join(vals) + "|\n"
        s.put(board, str(tab))
        rows[0] = "# " + title + "\n"
        body = "".join(rows)
    names = ("Context", "What to build", "Verification steps", "Notes", "Owner", "Parent / Epic")
    if fields:
        validate_fields(fields, names, partial=True)
    for key, value in fields.items():
        if key == "Owner":
            require(value in {"fkit-" + role for role in roles}, "Invalid task owner")
        if not any(row.rstrip() == "## " + key for _, row in visible_lines(body.splitlines())):
            body = body.rstrip() + "\n\n" + section(key, value)
        else:
            body = replace_section(body, key, value)
    s.put(path, body)
    return dict(path=path)


def rank_sprint(s, d):
    board, identity = board_path(s, d["board"])
    require(board != BACKLOG, "Backlog stays unranked")
    tab = table(s, board)
    order = d["order"]
    require(isinstance(order, list) and len(order) == len(set(order)), "Supply a unique ordered list of task IDs")
    rows = list(tab.rows())
    require(len(order) == len(rows), "Include every board row")
    original = {}
    for idx, row in enumerate(rows):
        path = linked_file(row[4], board)
        key = scalar(s.read(path), "ID")
        require(key not in original, "Duplicate task on board")
        original[key] = (idx, row, path)
    require(set(original) == set(order), "Order must cover this board's task IDs exactly")
    frozen = [i for i, row in enumerate(rows) if row[1].startswith(CLOSED)]
    newrows = []
    for idx, key in enumerate(order):
        prev, row, path = original[key]
        require(not any(min(prev, idx) <= i <= max(prev, idx) for i in frozen) or prev == idx,
                "Cannot rerank across closed history")
        if idx not in frozen:
            rank = re.sub(r"^(?:P?[0-9]+|—)(?=\s|$)", f"P{idx + 1}", row[2], count=1)
            require(rank != row[2] or row[2].split()[0] == f"P{idx + 1}", "Invalid original board rank")
            tab.set_cell(row[0], 1, rank)
            s.put(path, scalar(s.read(path), "Priority", str(idx + 1)))
            for other in s.path(SPRINTS).rglob("*.md"):
                otherpath = str(other.relative_to(s.root))
                if otherpath == board or key not in s.read(otherpath):
                    continue
                text = s.read(otherpath)
                if "## Status" not in text or "➡" not in text:
                    continue
                hist = Table(text)
                for ri, state, _, _, ref in hist.rows():
                    if state.startswith("➡") and points_to(ref, otherpath, path) and f"[{identity}]" in state:
                        state = re.sub(r" — priority P?\d+\b", "", state, count=1)
                        hist.set_cell(ri, 0, state + f" — priority {idx + 1}")
                s.put(otherpath, str(hist))
        newrows.append(tab.lines[row[0]])
    tab.lines[tab.start:tab.end] = newrows
    s.put(board, str(tab).rstrip() + f"\n\n## Owner-ruled re-rank — {date.today()}\n\n"
          + "Owner ruling: " + prose(d["authority"]) + "\n\nThis ruling is not producer precedent.\n")
    return dict(board=board)


def edit_sprint(s, d):
    from .documents import replace_section
    from .store import digest
    board, identity = board_path(s, d["board"])
    require(board != BACKLOG, "Use a live sprint board")
    body = s.read(board)
    require(d["expected_sha256"] == digest(body.encode()), "Sprint changed; read it again")
    require(any(k in d for k in ("title", "goal", "note")), "Supply title, goal or note")
    if "title" in d:
        rows = body.splitlines(keepends=True)
        rows[0] = f"# {identity} — {line(d['title'])}\n"
        body = "".join(rows)
    if "goal" in d:
        headings = [row.rstrip()[3:] for _, row in visible_lines(body.splitlines()) if row.startswith("## ")]
        candidates = [h for h in headings if h.lower() in ("goal", (identity + " goal").lower())]
        require(len(candidates) <= 1, "Ambiguous sprint goal")
        if candidates:
            body = replace_section(body, candidates[0], d["goal"])
        else:
            body = body.rstrip() + "\n\n" + section("Goal", d["goal"])
    if "note" in d:
        body = body.rstrip() + f"\n\n## Addendum — {date.today()}\n\n{prose(d['note'])}\n"
    s.put(board, body)
    return dict(board=board)
