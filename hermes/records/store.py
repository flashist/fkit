"""Plan edits in memory and replay interrupted multi-file operations under a project lock."""
import contextlib
import fcntl
import hashlib
import json
import os
from pathlib import Path
import stat
import subprocess
import tempfile


class RecordError(ValueError):
    pass


def require(condition, message):
    if not condition:
        raise RecordError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def atomic(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    mode = stat.S_IMODE(path.stat().st_mode) if path.exists() else 0o600
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as out:
        temp = Path(out.name)
        try:
            os.fchmod(out.fileno(), mode)
            out.write(data)
            out.flush()
            os.fsync(out.fileno())
            os.replace(temp, path)
        finally:
            temp.unlink(missing_ok=True)


def encoded(value):
    return json.dumps(value, sort_keys=True, ensure_ascii=False).encode()


class Store:
    def __init__(self, root):
        self.root = root.resolve()
        self.before = {}
        self.edits = {}
        self.move = None
        self.notes = []
        self.path("ai-agents")
        require((self.root / "ai-agents").is_dir(), "Run from the initialized project root.")

    def path(self, name):
        part = Path(name)
        require(bool(part.parts) and not part.is_absolute() and ".." not in part.parts,
                f"Invalid project path: {name}")
        require((part.parts[0] in ("ai-agents", ".fkit", "claude", "test") or
                 part.parts in (("AGENTS.md",), ("README.md",), ("CLAUDE.md",))) and
                part.parts[:2] != ("ai-agents", "wiki-vault"), f"Outside managed records: {name}")
        dest = self.root / part
        require(dest.resolve() == dest, f"Refusing symlink: {name}")
        return dest

    def read(self, name, default=None):
        if name in self.edits:
            return self.edits[name]
        p = self.path(name)
        if name not in self.before:
            self.before[name] = p.read_bytes() if p.exists() else None
        data = self.before[name]
        if data is None:
            require(default is not None, f"Missing {name}")
            return default
        return data.decode("utf-8")

    def put(self, name, body):
        self.read(name, "")
        self.edits[name] = body

    def create(self, name, body):
        require(not self.path(name).exists() and name not in self.edits, f"Already exists: {name}")
        self.put(name, body)

    def relocate(self, src, dst):
        a, b = self.path(src), self.path(dst)
        require(a.exists() and not b.exists(), f"Move needs existing {src} and unused {dst}")
        self.move = [src, dst, a.stat().st_dev, a.stat().st_ino]

    def changes(self):
        return [[name, digest(self.before[name]) if self.before[name] is not None else None, body]
                for name, body in self.edits.items() if self.before[name] != body.encode()]

    @contextlib.contextmanager
    def lock(self):
        directory = self.path(".fkit/records")
        directory.mkdir(parents=True, exist_ok=True)
        with self.path(".fkit/records/lock").open("a+b") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            yield

    def apply(self, journal, *, check_only=False):
        move = journal["move"]
        moved = False
        if move:
            src, dst, device, inode = move
            operation = journal["operation"]
            terminal = "cancelled" if operation.endswith("-cancelled") else "done"
            if operation in ("task-done", "task-cancelled"):
                prefix = "ai-agents/tasks/backlog/"
                destination = f"ai-agents/tasks/{terminal}/"
            else:
                require(operation in ("sprint-done", "sprint-cancelled"), "Unexpected move")
                prefix = "ai-agents/sprints/"
                destination = f"ai-agents/sprints/{terminal}/"
            require(src.startswith(prefix) and "/" not in src[len(prefix):] and
                    dst == destination + src[len(prefix):], "Invalid journal move")
            old, new = self.path(src), self.path(dst)
            require(old.exists() != new.exists(), f"Move conflict: {src} -> {dst}")
            moved = new.exists()
            item = (new if moved else old).stat()
            require((item.st_dev, item.st_ino) == (device, inode) or
                    (not (new if moved else old).is_dir() and
                     any(n == src and self.file_hash(new if moved else old) == digest(t.encode())
                         for n, _, t in journal["edits"])), "Move source changed")
        pending = []
        for name, previous, body in journal["edits"]:
            require(name == "AGENTS.md" or name.startswith("ai-agents/") or
                    journal["operation"] in ("sprint-done", "sprint-cancelled") and
                    (name in ("README.md", "CLAUDE.md") or name.startswith(("claude/", "test/")) and name.endswith(".md")) or
                    journal["operation"] == "review-prompt" and name == ".fkit/tmp/" +
                    digest(journal["id"].encode()) + "-adversarial-prompt.md", "Invalid journal target")
            if moved and (name == src or name.startswith(src + "/")):
                name = dst + name[len(src):]
            path = self.path(name)
            current = self.file_hash(path)
            if current != digest(body.encode()):
                require(current == previous, f"Concurrent edit in {name}. Original contents required for retry.")
                pending.append((path, body))
        if check_only:
            return
        for path, body in pending:
            atomic(path, body.encode())
        if move and not moved:
            new.parent.mkdir(parents=True, exist_ok=True)
            git = subprocess.run(["git", "rev-parse", "--is-inside-work-tree"], cwd=self.root,
                                 capture_output=True)
            tracked = git.returncode == 0 and subprocess.run(
                ["git", "ls-files", "--error-unmatch", "--", src], cwd=self.root, capture_output=True).returncode == 0
            if tracked:
                result = subprocess.run(["git", "mv", "--", src, dst], cwd=self.root, capture_output=True, text=True)
                require(result.returncode == 0, result.stderr.strip() or "git mv failed; retry after fixing the index")
            else:
                old.rename(new)

    @staticmethod
    def file_hash(path):
        require(not path.exists() or path.is_file(), f"Expected a regular file: {path}")
        return digest(path.read_bytes()) if path.exists() else None

    def finish(self, journal, active, receipt):
        self.apply(journal)
        atomic(receipt, encoded({k: journal[k] for k in ("actor", "request", "result")}))
        active.unlink()
        return journal["result"]

    def resume(self, actor, request_id, owner_verified=False):
        active = self.path(".fkit/records/pending.json")
        receipt = self.path(".fkit/records/" + digest(request_id.encode()) + ".json")
        with self.lock():
            if active.exists():
                journal = json.loads(active.read_bytes())
                require(journal["id"] == request_id and journal["actor"] == actor and
                        journal["owner_verified"] == owner_verified, "Resume requires the original request ID and actor")
                return self.finish(journal, active, receipt)
            require(receipt.is_file(), "Unknown request ID")
            done = json.loads(receipt.read_bytes())
            require(done["actor"] == actor, "Request belongs to another role")
            return done["result"]

    def run(self, operation, actor, request_id, payload, plan, owner_verified=False):
        request = digest(encoded([operation, actor, payload, owner_verified]))
        receipt = self.path(".fkit/records/" + digest(request_id.encode()) + ".json")
        active = self.path(".fkit/records/pending.json")
        with self.lock():
            if active.exists():
                journal = json.loads(active.read_bytes())
                require(journal["id"] == request_id and journal["request"] == request,
                        f"Resume interrupted {journal['operation']} as {journal['actor']} with request ID {journal['id']}.")
            elif receipt.exists():
                result = json.loads(receipt.read_bytes())
                require(result["request"] == request, "Request ID already used with different input")
                return result["result"]
            else:
                result = plan()
                changes = self.changes()
                result.update(files=[item[0] for item in changes], move=self.move[:2] if self.move else None,
                              notes=self.notes)
                journal = dict(id=request_id, request=request, actor=actor, operation=operation, edits=changes,
                               move=self.move, result=result, owner_verified=owner_verified)
                self.apply(journal, check_only=True)
                atomic(active, encoded(journal))
            return self.finish(journal, active, receipt)
