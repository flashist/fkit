"""A single, sample-only Responses request, independent of the agent runtime."""
import hashlib
import json
import queue
import threading
import time
import uuid

LIMITS = {"sample": 16000, "request": 2000}
NAME = "fkit_design_request"
SCHEMA = {"name": NAME, "description": "Request a design proposal about supplied text only; no fetching or edits.",
          "parameters": {"type": "object", "additionalProperties": False, "required": list(LIMITS),
                         "properties": {k: {"type": "string", "minLength": 1, "maxLength": v}
                                        for k, v in LIMITS.items()}}}
BUNDLE = ".fkit-private-designer-v1"
PROMPT_DIGEST = None
DEADLINE = 45


def instructions(home):
    path = home.parent / "fkit-designer" / BUNDLE
    if path.resolve(strict=True) != path or not path.is_file() or path.stat().st_size > 16384:
        raise ValueError()
    raw = path.read_bytes()
    record = json.loads(raw)
    text = record['instructions']
    expected = json.dumps({'instructions': text, 'sha256': PROMPT_DIGEST}).encode()
    if raw != expected or hashlib.sha256(text.encode()).hexdigest() != PROMPT_DIGEST:
        raise ValueError()
    return text


def _item_type(item):
    if not isinstance(item, dict) or item.get('type') not in ('message', 'reasoning'):
        raise ValueError()
    return item['type']


def _message_text(item):
    if item.get('status', 'completed') != 'completed':
        raise ValueError()
    parts = item.get('content')
    if item.get('role') != 'assistant' or not isinstance(parts, list) or len(parts) != 1:
        raise ValueError()
    part, = parts
    if not isinstance(part, dict) or part.get('type') != 'output_text':
        raise ValueError()
    text = part.get('text')
    if not isinstance(text, str) or not text.strip() or len(text) > 4000:
        raise ValueError()
    return text


def _read_stream(chunks, deadline):
    size = 0
    pending = b''
    candidate = None
    for chunk in chunks:
        size += len(chunk)
        if size > 262144 or time.monotonic() >= deadline:
            raise ValueError()
        pending += chunk
        while b'\n' in pending:
            line, pending = pending.split(b'\n', 1)
            if not line.startswith(b'data:'):
                continue
            event = json.loads(line[5:])
            if not isinstance(event, dict) or not isinstance(event.get('type'), str) or not event['type'].strip():
                raise ValueError()
            kind = event['type']
            if kind.startswith('response.function_call_arguments.'):
                raise ValueError()
            if kind in ('error', 'response.failed', 'response.incomplete'):
                raise ValueError()
            if 'item' in event or kind in ('response.output_item.added', 'response.output_item.done'):
                item = event.get('item')
                if _item_type(item) == 'message' and kind == 'response.output_item.done':
                    if candidate is not None:
                        raise ValueError()
                    candidate = _message_text(item)
            if kind == 'response.completed':
                final = event.get('response')
                if not isinstance(final, dict) or final.get('status') != 'completed' or 'output' not in final:
                    raise ValueError()
                output = final['output']
                if output is not None:
                    if not isinstance(output, list):
                        raise ValueError()
                    message, = [item for item in output if _item_type(item) == 'message']
                    text = _message_text(message)
                    if candidate is not None and text != candidate:
                        raise ValueError()
                    candidate = text
                if candidate is None or time.monotonic() >= deadline:
                    raise ValueError()
                return candidate
    raise ValueError()


def exchange(prompt, data, deadline):
    import httpx
    from agent.auxiliary_client import _resolve_codex_credential_and_base, _CODEX_AUX_BASE_URL
    from hermes_cli.config import load_config_readonly

    cfg = load_config_readonly()['model']
    if cfg.get('provider') != 'openai-codex' or not isinstance(cfg.get('default'), str):
        raise ValueError()
    model = cfg['default']
    token, base = _resolve_codex_credential_and_base(model)
    if not token or base != _CODEX_AUX_BASE_URL:
        raise ValueError()
    body = {'model': model, 'instructions': prompt,
            'input': [{'type': 'message', 'role': 'user', 'content': [{'type': 'input_text', 'text': data}]}],
            'store': False, 'stream': True, 'tools': []}
    remaining = deadline - time.monotonic()
    if remaining <= 0:
        raise TimeoutError()
    with httpx.Client(trust_env=False, follow_redirects=False, timeout=remaining) as client:
        with client.stream('POST', base.rstrip('/') + '/responses', json=body,
                           headers={'Authorization': 'Bearer ' + token}) as response:
            response.raise_for_status()
            return _read_stream(response.iter_bytes(4096), deadline)


def handle(args, home, team):
    result = {'request_id': str(uuid.uuid4())}
    deadline = time.monotonic() + DEADLINE
    try:
        marker = home / '.fkit-profile-v1'
        if home.parent.name != 'profiles' or home.name not in {'fkit-' + r for r in team} or marker.resolve(strict=True) != marker or not marker.is_file():
            raise ValueError()
        if type(args) is not dict or set(args) != set(LIMITS) or not all(
                isinstance(args[k], str) and args[k].strip() and len(args[k]) <= n for k, n in LIMITS.items()):
            return json.dumps(dict(result, error='Invalid sample or request'))
        prompt = instructions(home)
        data = json.dumps({k: args[k] for k in LIMITS}, ensure_ascii=False)
        reply = queue.Queue(maxsize=1)

        def run():
            try:
                reply.put(('proposal', exchange(prompt, data, deadline)))
            except Exception:
                reply.put(('error', 'Designer unavailable or invalid response'))

        threading.Thread(target=run, daemon=True).start()
        field, value = reply.get(timeout=max(0, deadline - time.monotonic()))
        if time.monotonic() >= deadline:
            raise queue.Empty()
        result[field] = value
    except queue.Empty:
        result['error'] = 'Designer deadline expired'
    except Exception:
        result['error'] = 'Designer unavailable'
    return json.dumps(result)
