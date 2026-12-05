"""Publish fkit-owned files into named Hermes profiles, retaining native configuration."""
import fcntl
import hashlib
import json
import os
from pathlib import Path
import shlex
import shutil
import stat
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
TEAM = json.loads((HERE / "plugin/team.json").read_text())
MARK = ".fkit-profile-v1"
PRIVATE_BUNDLE = ".fkit-private-designer-v1"
MODULE = "plugins/fkit-roles/designer.py"
# Keep the complete installed fingerprints of releases we support upgrading from.
PREVIOUS = {
    PRIVATE_BUNDLE: {"8da1ee950c6d4c08757a3089641ceb5c2ad40111d2a0476f09ba9cfbca78bae1"},
    MODULE: {"d6d54ef9ecf31a1dc332ec9bb9db9c0f4374804d19cd2bc3021ce75aeb9c645e"},
}


def needs_install(path, key, content):
    if (path.resolve() != path or any(p.exists() and not p.is_dir() for p in path.parents)
            or (path.exists() and not path.is_file())):
        raise SystemExit(f"Refusing unexpected path {path}")
    if not path.exists():
        return True
    if key == PRIVATE_BUNDLE and path.stat().st_size > 16384:
        raise SystemExit(f"Oversized private bundle: {path}")
    installed = path.read_bytes()
    if installed == content:
        return False
    if hashlib.sha256(installed).hexdigest() not in PREVIOUS[key]:
        raise SystemExit(f"Unrecognized installer asset; left untouched: {path}")
    return True


def rendered_module():
    digest = hashlib.sha256((HERE / "roles/fkit-designer.md").read_bytes()).hexdigest()
    return (HERE / "plugin/designer.py").read_bytes().replace(
        b"PROMPT_DIGEST = None", f"PROMPT_DIGEST = '{digest}'".encode())


def publish(path, content):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
        tmp.write(content)
    os.replace(tmp.name, path)


def private_designer(directory, *, remove=False):
    dest = directory / "fkit-designer"
    asset = dest / PRIVATE_BUNDLE
    prompt = (HERE / "roles/fkit-designer.md").read_text()
    digest = hashlib.sha256(prompt.encode()).hexdigest()
    content = json.dumps(dict(instructions=prompt, sha256=digest)).encode()
    if dest.resolve() != dest or (dest.exists() and not dest.is_dir()):
        raise SystemExit(f"Refusing unexpected path {dest}")
    if dest.exists() and remove:
        if asset.resolve() != asset or not asset.is_file() or asset.stat().st_size > 16384:
            raise SystemExit(f"Missing or unsafe private ownership record: {asset}")
        needs_install(asset, PRIVATE_BUNDLE, content)
        asset.unlink()
        remaining = sorted(item.name for item in dest.iterdir())
        if not remaining:
            dest.rmdir()
        else:
            print(f"Unfamiliar files left in {dest}: {remaining!r}", file=sys.stderr)
        return
    if not remove and dest.exists() and not asset.exists():
        raise SystemExit(f"Missing private ownership record; left untouched: {dest}")
    if not remove and needs_install(asset, PRIVATE_BUNDLE, content):
        if dest.exists():
            publish(asset, content)
            return
        with tempfile.TemporaryDirectory(dir=directory) as tmp:
            stage = Path(tmp) / dest.name
            stage.mkdir(mode=0o700)
            (stage / PRIVATE_BUNDLE).write_bytes(content)
            stage.rename(dest)


def refresh(directory, role, hermes):
    plugin_entry = "plugins/fkit-roles/__init__.py"
    shortcut_digests = {}
    files = {"SOUL.md": HERE / "roles" / f"fkit-{role}.md",
             "plugins/fkit-roles/carry-check.mjs": HERE.parent / "claude/carry-check-hook.mjs"}
    for name in ("designer.py", "__init__.py", "plugin.yaml", "team.json"):
        files["plugins/fkit-roles/" + name] = HERE / "plugin" / name
    for skill in TEAM[role]:
        relative = f"skills/{skill}/SKILL.md"
        files[relative] = HERE / relative
    if role == "lead":
        shortcuts = HERE / "roles/lead-skills"
        template = shortcuts / "delegate.md"
        routes = {skill: owner for owner, skills in TEAM.items() for skill in skills
                  if skill not in TEAM["lead"]}
        files["skills/fkit-status/SKILL.md"] = shortcuts / "fkit-status/SKILL.md"
        for skill in routes:
            specific = shortcuts / skill / "SKILL.md"
            files[f"skills/{skill}/SKILL.md"] = specific if specific.is_file() else template
        # Publish the guard after the shortcut bytes it trusts.
        files[plugin_entry] = files.pop(plugin_entry)
    plugin_changed = False
    for relative, source in files.items():
        dest = directory / relative
        if dest.resolve() != dest or (dest.exists() and not dest.is_file()):
            raise SystemExit(f"Refusing unexpected path {dest}")
        content = rendered_module() if relative == MODULE else source.read_bytes()
        if relative == "SOUL.md":
            content = content.rstrip() + b"\n\n" + (HERE / "roles/tool-use.md").read_bytes()
            if role in ("lead", "coder"):
                content += b"\n" + (HERE / "roles/owner-plan-approval.md").read_bytes()
                content += b"\n" + (HERE / "roles/verification.md").read_bytes()
        if relative == plugin_entry:
            launcher = str(HERE.parent / "bin/fkit")
            content = content.replace(b"RECORD_LAUNCHER = None", ("RECORD_LAUNCHER = " + repr(launcher)).encode())
            content = content.replace(b"LEAD_SHORTCUTS = {}", ("LEAD_SHORTCUTS = " + repr(shortcut_digests)).encode())
        if role == "lead" and source == template:
            skill = Path(relative).parent.name
            content = content.decode().format(skill=skill, role=routes[skill]).encode()
        if source.suffix == ".md":
            launcher = shlex.quote(str(HERE.parent / "bin/fkit"))
            content = content.replace(b"fkit helper ", (launcher + " helper ").encode())
        if role == "lead" and relative.startswith("skills/"):
            skill = Path(relative).parent.name
            if skill in routes:
                shortcut_digests[skill] = hashlib.sha256(content).hexdigest()
        if dest.exists() and content == dest.read_bytes():
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        publish(dest, content)
        if relative.startswith("plugins/"):
            plugin_changed = True
    if plugin_changed and (directory / "gateway.lock").exists():
        result = subprocess.run([hermes, "-p", directory.name, "fkit-reload"])
        if result.returncode:
            print(f"Updated {directory.name} on disk. Restart its serving gateway before using the new plugin.", file=sys.stderr)


def default_setting(hermes, key):
    raw = subprocess.check_output([hermes, "-p", "default", "config", "get", "--json", key], text=True)
    return json.loads(raw or "null")


def model_settings(hermes):
    source = default_setting(hermes, "model")
    if isinstance(source, dict):
        keys = ("provider", "default", "base_url", "api_mode", "context_length")
        return {key: source[key] for key in keys if source.get(key)}
    return {"default": source} if source else {}


def initial_settings(hermes, model):
    return {
        "_config_version": default_setting(hermes, "_config_version"),
        "model": model,
        "context_file_max_chars": 40000,
        "plugins": {"enabled": ["fkit-roles"], "isolation": "in_process"},
        # Onboarding can query the wiki, consult the architect, then seed the wiki.
        "delegation": {"backend": "fkit", "max_spawn_depth": 3, "oneshot_max_children": 8},
    }


def profiles_directory():
    home = Path(os.getenv("HERMES_HOME", "~/.hermes")).expanduser().resolve()
    root = home.parent.parent if home.parent.name == "profiles" else home
    return root / "profiles"


def remove_private_designer():
    directory = profiles_directory()
    if directory.is_symlink() or (directory.exists() and not directory.is_dir()):
        raise SystemExit(f"Refusing unexpected path {directory}")
    if not directory.exists():
        return
    path = directory / ".fkit-setup.lock"
    fd = os.open(path, os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW | os.O_NONBLOCK, 0o600)
    try:
        if not stat.S_ISREG(os.fstat(fd).st_mode):
            raise SystemExit(f"Refusing unexpected lock {path}")
        fcntl.flock(fd, fcntl.LOCK_EX)
        private_designer(directory, remove=True)
    finally:
        os.close(fd)


def setup(hermes):
    directory = profiles_directory()
    directory.mkdir(mode=0o700, parents=True, exist_ok=True)
    with (directory / ".fkit-setup.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        module = rendered_module()
        for role in TEAM:
            profile = directory / f"fkit-{role}"
            if profile.exists() or profile.is_symlink():
                if profile.is_symlink() or not (profile / MARK).is_file():
                    raise SystemExit(f"Profile already exists outside fkit management: {profile}")
                needs_install(profile / MODULE, MODULE, module)
        private_designer(directory)
        model = model_settings(hermes)
        settings = None
        all_skills = set().union(*TEAM.values())
        for role in TEAM:
            profile = directory / f"fkit-{role}"
            if profile.exists() or profile.is_symlink():
                if profile.is_symlink() or not (profile / MARK).is_file():
                    raise SystemExit(f"Profile already exists outside fkit management: {profile}")
                refresh(profile, role, hermes)
                continue
            if settings is None:
                settings = initial_settings(hermes, model)
            staging = Path(tempfile.mkdtemp(prefix=".fkit-", dir=directory))
            try:
                disabled = [] if role == "lead" else sorted(all_skills.difference(TEAM[role]))
                cfg = dict(settings, skills={"disabled": disabled})
                if role == "adversarial-reviewer":
                    cfg["platform_toolsets"] = {"cli": ["terminal", "file", "skills"]}
                (staging / "config.yaml").write_text(json.dumps(cfg, indent=2) + "\n")
                (staging / ".no-bundled-skills").touch()
                (staging / MARK).touch()
                refresh(staging, role, hermes)
                staging.rename(profile)
            finally:
                if staging.exists():
                    shutil.rmtree(staging)
        subprocess.run([hermes, "-p", "fkit-lead", "fkit-sync-models"], input=json.dumps(model),
                       text=True, check=True)
    return directory
