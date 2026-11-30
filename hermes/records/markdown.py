"""Markdown primitives for the headings and board tables used by fkit's readers."""
import os
from pathlib import Path
import re

from .store import require


def string(value, name="text"):
    require(isinstance(value, str) and value.strip() and "\0" not in value, f"Expected nonempty {name}")
    return value.strip()


def line(value, name="field"):
    value = string(value, name)
    require(len(value.splitlines()) == 1, f"Expected single line for {name}")
    return value


def slug(value):
    value = line(value, "slug")
    require(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", value), "Use a lowercase ASCII kebab-case slug")
    return value


def visible_lines(lines):
    fence = None
    for i, raw in enumerate(lines):
        mark = re.match(r"^ {0,3}(`{3,}|~{3,})(.*)$", raw.rstrip("\r\n"))
        if fence:
            if mark and mark[1].startswith(fence) and not mark[2].strip():
                fence = None
        elif mark:
            fence = mark[1]
        else:
            yield i, raw


def prose(value, name="section"):
    value = string(value, name)
    require(not any(re.match(r"^ {0,3}#{1,2}(?:\s|$)", row) for _, row in visible_lines(value.splitlines())),
            f"Use level-three or deeper headings inside {name}")
    last = list(visible_lines([*value.splitlines(), "fkit-end-of-section"]))
    require(last and last[-1][0] == len(value.splitlines()), f"Unclosed code fence in {name}")
    return value


def section(title, value):
    return "## " + title + "\n" + prose(value, title) + "\n"


def sections(body, title):
    lines = body.splitlines(keepends=True)
    headings = [(i, row.rstrip()) for i, row in visible_lines(lines) if re.match(r"^#{1,2} ", row)]
    starts = [i for i, row in headings if row == "## " + title]
    require(len(starts) == 1, f"Expected exactly one ## {title} heading")
    start = starts[0]
    end = next((i for i, _ in headings if i > start), len(lines))
    return lines, start + 1, end


def scalar(body, name, value=None):
    lines, lo, hi = sections(body, name)
    i = next((i for i in range(lo, hi) if lines[i].strip()), None)
    require(i is not None, f"Missing ## {name} value")
    # Legacy briefs keep dated placement decisions below the scalar in a separate paragraph.
    require(i + 1 == hi or not lines[i + 1].strip() or lines[i + 1].startswith(">"),
            f"Ambiguous ## {name} value")
    if value is None:
        return lines[i].strip()
    lines[i] = line(value) + ("\r\n" if lines[i].endswith("\r\n") else "\n")
    return "".join(lines)


def cell(value):
    return re.sub(r"(?<!\\)\|", r"\\|", line(value, "table cell"))


def rel(target, source):
    return os.path.relpath(target, Path(source).parent)


TABLE = "## Status\n\n| Status | Priority | Task | Brief |\n|---|---|---|---|\n"
LINK = re.compile(r"(?<=\]\()([^()\s]+)(?=\))")


class Table:
    def __init__(self, body):
        self.lines, start, end = sections(body, "Status")
        headers = []
        for i in range(start, end):
            if not self.lines[i].lstrip().startswith("|"):
                continue
            labels = [c.strip().lower() for c in self.lines[i].strip().strip("|").split("|")]
            if {"status", "task", "brief"} <= set(labels):
                headers.append((i, labels))
        require(len(headers) == 1, "Missing or ambiguous Status / Task / Brief table")
        heading, self.labels = headers[0]
        require(len(self.labels) == len(set(self.labels)), "Ambiguous board column names")
        self.standard = self.labels == ["status", "priority", "task", "brief"]
        self.start = heading + 2
        separator = r"\s*\|(?:\s*:?-+:?\s*\|){" + str(len(self.labels)) + r"}\s*"
        require(self.start <= end and re.fullmatch(separator, self.lines[self.start - 1]), "Malformed table separator")
        self.end = self.start
        while self.end < end and self.lines[self.end].lstrip().startswith("|"):
            self.end += 1

    def values(self, i):
        raw = self.lines[i].strip()[1:-1]
        if self.standard:
            status, rank, rest = raw.split("|", 2)
            title, brief = rest.rsplit("|", 1)
            return [status, rank, title, brief]
        parts = re.split(r"(?<!\\)\|", raw)
        require(len(parts) == len(self.labels), f"Malformed board row {i + 1}")
        return parts

    def rows(self):
        for i in range(self.start, self.end):
            fields = dict(zip(self.labels, (v.strip() for v in self.values(i))))
            yield i, fields["status"], fields.get("priority", "—"), fields["task"], fields["brief"]

    def set_cell(self, i, col, value):
        name = ("status", "priority")[col]
        require(name in self.labels, f"Missing board column {name}")
        parts = self.values(i)
        parts[self.labels.index(name)] = " " + value + " "
        newline = "\r\n" if self.lines[i].endswith("\r\n") else "\n"
        self.lines[i] = "|" + "|".join(parts) + "|" + newline

    def add(self, status, rank, title, brief):
        values = dict(status=status, priority=rank, task=title, brief=brief)
        row = "| " + " | ".join(values.get(k, "—") for k in self.labels) + " |\n"
        if self.end and not self.lines[self.end - 1].endswith("\n"):
            self.lines[self.end - 1] += "\n"
        self.lines.insert(self.end, row)
        self.end += 1

    def rank(self, ranked_empty=True):
        ranks = [r for _, _, r, _, _ in self.rows()]
        if (not ranks and not ranked_empty) or (ranks and all(r == "—" for r in ranks)):
            return None
        tokens = [re.match(r"^P?(\d+)(?:\s|$)", r) for r in ranks]
        numbers = [int(m[1]) for m in tokens if m]
        require(len(numbers) == len(ranks) and len(numbers) == len(set(numbers)), "Mixed or duplicate board ranks")
        return max(numbers, default=0) + 1

    def __str__(self):
        return "".join(self.lines)


def linked_file(brief_cell, board):
    links = LINK.findall(brief_cell)
    require(len(links) == 1, f"Ambiguous brief link on {board}: {brief_cell}")
    return os.path.normpath(os.path.join(os.path.dirname(board), links[0].partition("#")[0]))
