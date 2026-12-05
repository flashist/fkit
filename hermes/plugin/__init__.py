import hashlib
import json
import re
import subprocess
from html import escape
from pathlib import Path
from tempfile import NamedTemporaryFile

from agent.delegation_provider import DelegationProvider, DelegationRouteError
from hermes_constants import get_hermes_home


HERE = Path(__file__).parent
TEAM = json.loads((HERE / "team.json").read_text())
LEAD_SHORTCUTS = {}
DESIGNER_ACCEPTED = False

VERIFICATION_TEXT_FIELDS = {
    "target": "Exact revision and project or disposable copy to verify.",
    "actions": "What the run will do, including launch effects and cleanup.",
    "operator": "Who will operate the controls and which supported tool they will use.",
    "approval_route": "Project consent and any separate native tool approval route.",
    "observer": "Who or what can see, hear, or otherwise observe the result.",
    "evidence": "The observation required to decide whether this check passed.",
}
OPERATOR_SESSIONS = ("background_worker", "live_session", "owner")
VERIFICATION_PROPERTIES = {
    **{name: {"type": "string", "description": description}
       for name, description in VERIFICATION_TEXT_FIELDS.items()},
    "operator_session": {"type": "string", "enum": list(OPERATOR_SESSIONS),
                         "description": "Where the operator will perform the actions."},
    "requires_live_tool_approval": {"type": "boolean", "description": "The operator needs a native tool prompt in a live session."},
    "operator_ready": {"type": "boolean", "description": "The operator, controls, and required approval route are ready."},
    "observer_ready": {"type": "boolean", "description": "The observer can collect the required evidence for this run."},
}
VERIFICATION_SCHEMA = {"type": "object", "properties": VERIFICATION_PROPERTIES,
                       "required": list(VERIFICATION_PROPERTIES)}


def verification_problems(check):
    if not isinstance(check, dict):
        return ["Provide the interactive verification setup as an object."]

    problems = [f"Provide {name}." for name in VERIFICATION_TEXT_FIELDS
                if not isinstance(check.get(name), str) or not check[name].strip()]
    operator_session = check.get("operator_session")
    if operator_session not in OPERATOR_SESSIONS:
        problems.append("Select background_worker, live_session, or owner as the operator session.")
    live_approval = check.get("requires_live_tool_approval")
    if not isinstance(live_approval, bool):
        problems.append("State whether the operator needs a live tool approval.")
    elif live_approval and operator_session != "live_session":
        problems.append("Use an owner-facing session for the tool approval before starting this check.")
    if check.get("operator_ready") is not True:
        problems.append("Confirm the operator, controls, and approval route are ready.")
    if check.get("observer_ready") is not True:
        problems.append("Confirm the observer can collect the required evidence.")
    return problems


def verification_preflight(args, **kwargs):
    problems = verification_problems(args)
    return json.dumps({"status": "not ready", "problems": problems} if problems
                      else {"status": "setup complete"})


class FkitRoles(DelegationProvider):
    @property
    def name(self):
        return "fkit"

    def task_parameters(self, config):
        return {
            "fkit_role": {"type": "string", "enum": list(TEAM),
                          "description": "Role responsible for this unit of work."},
            "fkit_verification": {**VERIFICATION_SCHEMA,
                                  "description": "Required for a handoff that launches or runs interactive verification."},
        }

    def description(self, config):
        return "Choose fkit_role for every task. Each runs in that role's Hermes profile."

    def route_task(self, task, config):
        role = task.get("fkit_role")
        if role not in TEAM:
            raise DelegationRouteError("Choose a named fkit_role before delegating.")
        if "fkit_verification" in task:
            problems = verification_problems(task["fkit_verification"])
            if problems:
                raise DelegationRouteError("Interactive verification is not ready. " + " ".join(problems))
        return {"profile": f"fkit-{role}", "label": role}


def check_handoffs(args, task_id):
    # A gateway can serve several projects from one process. Read the same
    # workspace that Hermes file tools use for this particular tool call.
    from tools.delegate_tool_tasks import _recover_tasks_from_json_string, _validate_batch_tasks
    from tools.file_tools_paths import _resolve_path_for_task
    from tools.terminal_tool import record_session_cwd

    raw_tasks = args.get("tasks")
    recovered, error = _recover_tasks_from_json_string(raw_tasks)
    if error:
        return None
    batch = recovered if recovered is not None else raw_tasks
    is_batch = isinstance(batch, list) and bool(batch)
    tasks = batch if is_batch else [args]
    if any(not isinstance(task, dict) for task in tasks):
        return None
    directory = Path(_resolve_path_for_task(".", task_id or "default"))
    root = next((p for p in (directory, *directory.parents)
                 if (p / "ai-agents").is_dir()), None)
    if root is None:
        return {"action": "block", "message": "No fkit project at this task's working directory. Open the project with fkit first."}
    # Hermes seeds a profile-routed child from the parent's recorded terminal cwd.
    # A workspace registered by --in can exist before that record does.
    if task_id:
        record_session_cwd(task_id, str(root))
    # Validate the original goals first so a display label cannot make a placeholder pass.
    label_goals = is_batch and _validate_batch_tasks(tasks) is None
    forwarded = []
    for task in tasks:
        context = str(task.get("context") or "")
        goal = task.get("goal")
        prompt = "\n".join((str(goal or ""), context))
        if "plan:" in prompt and "blob" in prompt:
            payload = {"cwd": str(root), "tool_name": "Agent", "tool_input": {"prompt": prompt}}
            try:
                check = subprocess.run(["node", str(HERE / "carry-check.mjs")], input=json.dumps(payload),
                                       text=True, stdout=subprocess.PIPE, check=True, timeout=10)
                if check.stdout.strip():
                    reason = json.loads(check.stdout)["hookSpecificOutput"]["permissionDecisionReason"]
                    return {"action": "block", "message": f"Plan handoff in {root}: {reason}"}
            except (OSError, ValueError, KeyError, subprocess.SubprocessError) as exc:
                return {"action": "block", "message": f"Could not verify this plan handoff: {exc}"}
        location = (f"fkit project directory: {root}\nUse this absolute directory as terminal workdir "
                    "and anchor all project file paths here. Read its AGENTS.md. "
                    "If it is inaccessible, return the error to the parent.")
        verification = task.get("fkit_verification")
        if isinstance(verification, dict):
            context += "\n\nInteractive verification setup:\n" + json.dumps(verification, ensure_ascii=False)
        handoff = dict(task, context=location + "\n\n" + context)
        role = task.get("fkit_role")
        if label_goals and isinstance(role, str) and role in TEAM and isinstance(goal, str) and goal.strip():
            label = f"[fkit-{role}]"
            if not goal.lstrip().startswith(label):
                handoff["goal"] = f"{label}\n{goal}"
        forwarded.append(handoff)
    replacement = {"tasks": forwarded} if is_batch else {"context": forwarded[0]["context"]}
    return {"action": "modify", "args": replacement}


def record_edit(args, task_id):
    from tools.file_tools_paths import _resolve_path_for_task

    paths = [args["path"]] if args.get("path") else []
    for row in str(args.get("patch", "")).splitlines():
        header = re.match(r"^\*\*\*\s*(Update File|Add File|Delete File|Move File|Move to):\s*(.+)$", row)
        if header:
            paths.extend(header[2].split(" -> ") if header[1] == "Move File" else [header[2]])
    for value in paths:
        path = Path(_resolve_path_for_task(value, task_id or "default"))
        tree = next((p for p in path.parents if p.name == "ai-agents"), None)
        if tree is None:
            continue
        relative = path.relative_to(tree).as_posix()
        if re.fullmatch(
            r"tasks/(backlog|done|cancelled)/([^/]+/)?(brief|plan|plan-review|worklog|review|coder-handoff)\.md"
            r"|sprints/(?:done/|cancelled/|reviews/)?[^/]+\.md"
            r"|knowledge-base/(?:PROJECT|architecture(?:-[^/]+)?|decisions/(?i:adr)-[^/]+"
            r"|reports/\d{4}-\d{2}-\d{2}-(?:design|eval)-[^/]+)\.md", relative
        ):
            return {"action": "block", "message": "Use fkit_record for this managed project document. "
                    "Use describe for the operations available to this role."}


def is_lead_shortcut(profile, name, args):
    digest = LEAD_SHORTCUTS.get(name)
    if not digest or args.get("name") != name or args.get("file_path"):
        return False
    try:
        from tools.skills_tool import locate_skill, skill_search_dirs

        roots, _ = skill_search_dirs()
        error, _, resolved = locate_skill(name, None, roots)
        installed = profile / "skills" / name / "SKILL.md"
        return (error is None and resolved == installed and installed.resolve(strict=True) == installed
                and hashlib.sha256(installed.read_bytes()).hexdigest() == digest)
    except Exception:
        return False


def guard(tool_name, args, **kwargs):
    profile = get_hermes_home()
    role = profile.name.removeprefix("fkit-")
    if role not in TEAM or profile.name != "fkit-" + role or not (profile / ".fkit-profile-v1").is_file():
        return None
    if role == "adversarial-reviewer" and tool_name not in {
        "read_file", "search_files", "terminal", "process", "skill_view", "skills_list", "fkit_record",
        *(["fkit_design_request"] if DESIGNER_ACCEPTED else []),
    }:
        return {"action": "block", "message": "The adversarial reviewer returns findings only."}
    if role != "wiki" and tool_name in ("write_file", "patch"):
        return record_edit(args, kwargs.get("task_id"))
    if tool_name == "delegate_task":
        return check_handoffs(args, kwargs.get("task_id"))
    if tool_name == "skill_view":
        name = re.split(r"[/:]", args.get("name", ""))[-1]
        if name.startswith("fkit-") and name not in TEAM.get(role, []):
            if role == "lead" and is_lead_shortcut(profile, name, args):
                return None
            return {"action": "block", "message": f"Delegate {name} to its owning fkit role."}


# Profile installation binds the launcher to the same release as the loaded skills.
RECORD_LAUNCHER = None


def project_record(args, **kwargs):
    from tools.file_tools_paths import _resolve_path_for_task
    role = get_hermes_home().name.removeprefix("fkit-")
    if role not in TEAM or role == "wiki":
        return json.dumps({"error": "This profile has no managed record operations"})
    cwd = Path(_resolve_path_for_task(".", kwargs.get("task_id") or "default"))
    root = next((p for p in (cwd, *cwd.parents) if (p / "ai-agents").is_dir()), None)
    if root is None:
        return json.dumps({"error": "Open an initialized fkit project"})
    command = [str(RECORD_LAUNCHER or HERE.parents[1] / "bin/fkit"), "record",
               str(args.get("operation", "describe")), "--role", role]
    if args.get("request_id"):
        command.extend(["--request-id", str(args["request_id"])])
    try:
        result = subprocess.run(command, input=json.dumps(args.get("fields", {})), text=True,
                                cwd=root, capture_output=True)
    except OSError as exc:
        return json.dumps({"error": str(exc)})
    return result.stdout.strip() if result.returncode == 0 else json.dumps({"error": result.stderr.strip()})


def plan_preview(args, **kwargs):
    from agent.delegation_context import is_delegated_child_process_context
    if is_delegated_child_process_context():
        return json.dumps({"error": "Return the plan to the owner-facing session for preview."})
    title = args.get("title")
    summary = args.get("summary")
    plan = args.get("plan")
    review = args.get("review", "")
    if not all(isinstance(value, str) and value.strip() for value in (title, plan)):
        return json.dumps({"error": "Provide a title and the full plan."})
    if not isinstance(summary, list) or not 1 <= len(summary) <= 4 or not all(
        isinstance(item, str) and item.strip() for item in summary
    ):
        return json.dumps({"error": "Provide one to four short summary bullets."})
    if not isinstance(review, str):
        return json.dumps({"error": "Review details must be text."})

    bullets = "\n".join(f"<li>{escape(item)}</li>" for item in summary)
    review_section = f"<details><summary>Review details</summary><pre>\n{escape(review)}</pre></details>" if review else ""
    page = f"""<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>{escape(title)} · Plan review</title>
<style>
  :root {{ color-scheme: light dark; }}
  body {{ max-width: 70ch; margin: clamp(2rem, 8vw, 5rem) auto; padding: 0 1.25rem;
          font: 1.0625rem/1.6 system-ui, sans-serif; }}
  h1 {{ font-size: clamp(1.8rem, 4vw, 2.5rem); line-height: 1.15; overflow-wrap: anywhere; }}
  ul {{ padding-inline-start: 1.4rem; overflow-wrap: anywhere; }}
  li + li {{ margin-block-start: .6rem; }}
  details {{ border-block-start: 1px solid GrayText; margin-block-start: 1rem; padding-block-start: .8rem; }}
  summary {{ cursor: pointer; font-weight: 650; }}
  pre {{ white-space: pre-wrap; overflow-wrap: anywhere; font-size: .9rem; }}
</style>
<main>
  <h1>{escape(title)}</h1>
  <ul>{bullets}</ul>
  <p>Approve or request changes in your fkit conversation.</p>
  <details><summary>Full plan</summary><pre>
{escape(plan)}</pre></details>
  {review_section}
</main>
</html>
"""
    try:
        content = page.encode("utf-8")
        with NamedTemporaryFile(prefix="fkit-plan-", suffix=".html", delete=False) as preview:
            preview.write(content)
    except (OSError, UnicodeError):
        return json.dumps({"error": "Could not create the temporary preview. Show the plan in chat."})
    return json.dumps({"path": preview.name})


def reload_profile(args):
    from hermes_cli.plugins_activation import reload_running_gateway
    reply = reload_running_gateway()
    if not reply or not reply.get("reloaded"):
        raise SystemExit("Gateway did not confirm the reload. Restart the gateway serving this profile after active work finishes.")
    print(f"Reloaded fkit plugin in {get_hermes_home().name}.")


def provider_defaults(model):
    import os
    import sys
    import tomllib

    if model.get("provider") != "openai-codex":
        return model
    home = Path(os.environ.get("CODEX_HOME") or "~/.codex").expanduser()
    try:
        with (home / "config.toml").open("rb") as stream:
            codex = tomllib.load(stream)
    except FileNotFoundError:
        return model
    except (OSError, ValueError) as exc:
        print(f"fkit: could not read {home / 'config.toml'} ({type(exc).__name__}). Using the Hermes default.",
              file=sys.stderr)
        return model
    active = codex.get("profiles", {}).get(codex.get("profile"), {})
    name = active.get("model", codex.get("model"))
    provider = active.get("model_provider", codex.get("model_provider", "openai"))
    if provider == "openai" and isinstance(name, str) and name.strip():
        return dict(model, default=name.strip())
    return model


def sync_models(args):
    import hashlib
    import sys
    from hermes_cli.config import atomic_config_replace, require_readable_config_before_write

    base = json.load(sys.stdin)
    target = provider_defaults(base)
    fields = ("provider", "default", "base_url", "api_mode", "context_length")

    def signature(route):
        return hashlib.sha256(json.dumps(route, sort_keys=True).encode()).hexdigest()

    for role in TEAM:
        directory = get_hermes_home().parent.resolve() / ("fkit-" + role)
        path = directory / "config.yaml"
        if path.resolve() != path or not (directory / ".fkit-profile-v1").is_file():
            raise SystemExit(f"Expected an fkit-managed profile at {directory}")
        cfg = require_readable_config_before_write(path)
        if role == "lead":
            # Remove old installer defaults once. Later disables belong to the owner.
            entry = cfg.setdefault("plugins", {}).setdefault("entries", {}).setdefault("fkit-roles", {})
            options = entry.setdefault("settings", {})
            shortcuts = set().union(*TEAM.values()).difference(TEAM["lead"]) | {"fkit-status"}
            installed = set(options.get("lead_shortcuts_installed", []))
            if options.get("status_shortcut_installed"):
                installed.add("fkit-status")
            added = shortcuts - installed
            if added:
                disabled = cfg.get("skills", {}).get("disabled", [])
                disabled[:] = [name for name in disabled if name not in added]
                options["lead_shortcuts_installed"] = sorted(installed | added)
                atomic_config_replace(path, cfg)
        current = cfg.get("model")
        if not isinstance(current, dict):
            continue
        route = {key: current[key] for key in fields if current.get(key)}
        settings = cfg.get("plugins", {}).get("entries", {}).get("fkit-roles", {}).get("settings", {})
        saved = settings.get("inherited_route")
        # Legacy profiles have no provenance. Adopt only those matching the original seed.
        if (saved is None and route != base) or (saved is not None and signature(route) != saved):
            continue
        if route == target and saved is not None:
            continue
        cfg["model"] = {**{k: v for k, v in current.items() if k not in fields}, **target}
        entry = cfg.setdefault("plugins", {}).setdefault("entries", {}).setdefault("fkit-roles", {})
        entry.setdefault("settings", {})["inherited_route"] = signature(target)
        atomic_config_replace(path, cfg)


def project_session(args):
    import fcntl
    from uuid import NAMESPACE_URL, uuid4, uuid5
    from hermes_cli.gateway_client import GatewayClientError, GatewayRPCError
    from hermes_cli.gateway_connection import GatewayConnection

    root = Path.cwd().resolve()
    if get_hermes_home().name != "fkit-lead" or not (root / "ai-agents").is_dir():
        raise SystemExit("Run fkit desktop from the project directory.")
    project_key = uuid5(NAMESPACE_URL, "fkit-lead:" + root.as_uri()).hex
    bindings = get_hermes_home() / "fkit-desktop"
    bindings.mkdir(mode=0o700, exist_ok=True)
    binding = bindings / project_key
    connection = GatewayConnection()
    try:
        connection.start()
        with (bindings / (project_key + ".lock")).open("a") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            request = binding.read_text().strip() if binding.exists() else project_key
            if args.fresh:
                request = "onboard-" + uuid4().hex

            def remember(key):
                tmp = binding.with_suffix(".tmp")
                tmp.write_text(key)
                tmp.replace(binding)

            def open_chat(key):
                # Hermes also resolves by title; two project roots can share a basename.
                name = "fkit · " + root.name
                if key.startswith("onboard-"):
                    name += " · onboarding " + key[8:16]
                for title in (name, name + " · " + project_key[:8]):
                    chat = connection.call("session.create", request_id=key, cwd=str(root),
                                           row_cwd=str(root), source="gui", title=title)
                    if Path(chat["info"]["cwd"]).resolve() == root:
                        return chat
                raise SystemExit("Hermes returned a chat for a different project directory.")

            try:
                result = open_chat(request)
            except GatewayRPCError as error:
                if str(error) != "not_found":
                    raise
                # Hermes remembers the creation request even after the chat disappears.
                # Persist its successor before the RPC so an interrupted retry uses the same key.
                prefix = "onboard-" if request.startswith("onboard-") else ""
                request = prefix + uuid4().hex
                remember(request)
                result = open_chat(request)
            if args.fresh:
                remember(request)
        if result["message_count"] == 0 and not result.get("pending"):
            # A stable submission ID prevents a second greeting on concurrent launches.
            connection.call(
                "prompt.submit", session_id=result["session_id"], submission_id="fkit-welcome-" + request,
                display_kind="hidden",
                text=("The owner explicitly requested a fresh onboarding interview for this project. "
                      "Start now, even if PROJECT.md and .fkit/intake.md already exist. "
                      "For this opening turn, simply welcome them and ask the first interview question: "
                      "What should this project help its users do, and who are those users? "
                      "Wait for their answer before using tools or updating files. Finish collecting "
                      "current answers in this chat, then ask for explicit onboarding confirmation "
                      "before dispatching any workers."
                      if request.startswith("onboard-") else
                      "Desktop welcome only. Use no tools. Reply with this text:\n\n"
                      "Welcome to fkit. This is your project’s lead chat. "
                      "You can describe a task in your own words, even if this is your first time using fkit.\n\n"
                      "**What’s next?** Type your task below and press Enter. "
                      "For example: “Show me what’s ready to work on.”"))
        print(json.dumps({"session": result["stored_session_id"]}))
    except GatewayClientError as error:
        raise SystemExit(f"Could not open the fkit lead chat for {root}: {error}") from None
    finally:
        connection.close()


def register(ctx):
    schema = {"name": "fkit_record", "description": "Read field contracts or apply a role-owned fkit record change. "
              "Use describe with fields.operation for the input contract. Reuse request_id on retry.",
              "parameters": {"type": "object", "properties": {
                  "operation": {"type": "string"}, "request_id": {"type": "string"},
                  "fields": {"type": "object"}}, "required": ["operation"]}}
    profile = get_hermes_home().name
    if DESIGNER_ACCEPTED and profile in {"fkit-" + role for role in TEAM} and (get_hermes_home() / ".fkit-profile-v1").is_file():
        from . import designer
        ctx.register_tool(name=designer.NAME, toolset="file", schema=designer.SCHEMA,
                          handler=lambda args, **kwargs: designer.handle(args, get_hermes_home(), TEAM))
    if profile in {"fkit-" + role for role in TEAM if role != "wiki"}:
        ctx.register_tool(name="fkit_record", toolset="file", schema=schema, handler=project_record)
    if profile in ("fkit-lead", "fkit-coder"):
        ctx.register_tool(
            name="fkit_verification_preflight", toolset="file", handler=verification_preflight,
            schema={"name": "fkit_verification_preflight", "parameters": VERIFICATION_SCHEMA,
                    "description": "Check the declared setup for interactive verification before launch. "
                                   "Reports missing prerequisites. Grants no tool or project approval."},
        )
        preview_schema = {
            "name": "fkit_plan_preview",
            "description": "On owner request, create a temporary local HTML preview of the exact plan and review.",
            "parameters": {
                "type": "object",
                "properties": {
                    "title": {"type": "string"},
                    "summary": {"type": "array", "items": {"type": "string"}, "minItems": 1, "maxItems": 4},
                    "plan": {"type": "string", "description": "Exact text of the current draft."},
                    "review": {"type": "string", "description": "Full review details and any warnings."},
                },
                "required": ["title", "summary", "plan"],
            },
        }
        ctx.register_tool(name="fkit_plan_preview", toolset="file", schema=preview_schema, handler=plan_preview)

    ctx.register_cli_command(name="fkit-sync-models", help="Refresh provider defaults for fkit-managed roles",
                             setup_fn=lambda parser: None, handler_fn=sync_models)
    ctx.register_cli_command(name="fkit-project-session", help="Open the project’s native lead session",
                             setup_fn=lambda parser: parser.add_argument("--fresh", action="store_true"),
                             handler_fn=project_session)
    ctx.register_cli_command(name="fkit-reload", help="Reload this profile’s gateway plugins",
                             setup_fn=lambda parser: None, handler_fn=reload_profile)
    ctx.register_delegation_provider(FkitRoles())
    ctx.register_hook("pre_tool_call", guard)
