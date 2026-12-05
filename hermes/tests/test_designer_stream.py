import importlib.util
import json
from pathlib import Path
import unittest
from unittest.mock import MagicMock, patch


spec = importlib.util.spec_from_file_location('designer', Path(__file__).resolve().parents[1] / 'plugin/designer.py')
assert spec is not None and spec.loader is not None
designer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(designer)


def message(text: object = 'proposal'):
    return {'type': 'message', 'role': 'assistant', 'content': [{'type': 'output_text', 'text': text}]}


def done(item):
    return {'type': 'response.output_item.done', 'item': item}


def completed(output):
    return {'type': 'response.completed', 'response': {'status': 'completed', 'output': output}}


def wire(*events):
    return b''.join(b'data: ' + json.dumps(e, ensure_ascii=False).encode() + b'\n\n' for e in events)


class DesignerStreamTests(unittest.TestCase):
    def setUp(self):
        clock = patch.object(designer.time, 'monotonic', return_value=0)
        self.clock = clock.start()
        self.addCleanup(clock.stop)

    def parse(self, *chunks):
        return designer._read_stream(chunks, 45)

    def test_exchange_sends_typed_user_message(self):
        prompt = 'Synthetic private instructions'
        data = json.dumps({'sample': 'idée "A"\nB', 'request': 'Réviser'}, ensure_ascii=False)
        model, base, token = 'test-model', 'https://designer.invalid', 'test-token'
        config, aux, httpx = MagicMock(), MagicMock(), MagicMock()
        config.load_config_readonly.return_value = {'model': {'provider': 'openai-codex', 'default': model}}
        aux._CODEX_AUX_BASE_URL = base
        aux._resolve_codex_credential_and_base.return_value = (token, base)
        stream = httpx.Client.return_value.__enter__.return_value.stream
        response = stream.return_value.__enter__.return_value
        response.iter_bytes.return_value = [wire(completed([message('test proposal')]))]
        with patch.dict('sys.modules', {'hermes_cli.config': config, 'agent.auxiliary_client': aux, 'httpx': httpx}):
            self.assertEqual(designer.exchange(prompt, data, 45), 'test proposal')
        stream.assert_called_once()
        args, kwargs = stream.call_args
        self.assertEqual(args, ('POST', base + '/responses'))
        self.assertEqual(kwargs['headers'], {'Authorization': 'Bearer ' + token})
        self.assertEqual(kwargs['json'], {
            'model': model, 'instructions': prompt,
            'input': [{'type': 'message', 'role': 'user', 'content': [{'type': 'input_text', 'text': data}]}],
            'store': False, 'stream': True, 'tools': [],
        })

    def test_completion_formats(self):
        text = '  idée  '
        msg = message(text)
        reason = {'type': 'reasoning'}
        for events in [(completed([reason, msg]),), (done(reason), done(msg), completed(None)),
                       (done(msg), completed([msg]))]:
            with self.subTest(events=events):
                stream = wire(*events)
                split = stream.index('é'.encode()) + 1
                self.assertEqual(self.parse(stream[:split], stream[split:]), text)

    def test_candidate_cannot_replace_invalid_completion(self):
        msg = message()
        for end in [(), (completed([]),), (completed({}),), (completed([{'type': 'reasoning'}]),),
                    (completed([message('different')]),), (completed([msg, msg]),),
                    (done(msg), completed(None)), ({'type': 'response.completed', 'response': {'status': 'completed'}},),
                    ({'type': 'response.completed', 'response': {'status': 'incomplete', 'output': [msg]}},)]:
            with self.subTest(end=end), self.assertRaises(ValueError):
                self.parse(wire(done(msg), *end))

    def test_deltas_are_not_candidates(self):
        with self.assertRaises(ValueError):
            self.parse(wire({'type': 'response.output_text.delta', 'delta': 'proposal'}, completed(None)))

    def test_tool_arguments_without_item_invalidate_completion(self):
        for suffix, field in [('delta', 'delta'), ('done', 'arguments')]:
            event = {'type': 'response.function_call_arguments.' + suffix, field: '{}'}
            with self.subTest(suffix=suffix), self.assertRaises(ValueError):
                self.parse(wire(event, completed([message()])))

    def test_incomplete_message_from_either_source(self):
        msg = dict(message(), status='incomplete')
        for events in [(completed([msg]),), (done(msg), completed(None))]:
            with self.subTest(events=events), self.assertRaises(ValueError):
                self.parse(wire(*events))

    def test_invalid_items_from_either_source(self):
        for item in [None, {}, {'type': 'function_call'}, dict(message(), role='user'),
                     dict(message(), content=[]), dict(message(), content=message()['content'] * 2),
                     dict(message(), content=[{'type': 'refusal', 'text': 'no'}]), message(None), message('  ')]:
            for events in [(done(item), completed(None)), (completed([item]),)]:
                with self.subTest(events=events), self.assertRaises(ValueError):
                    self.parse(wire(*events))

    def test_failure_and_malformed_events(self):
        for prefix in [wire({'type': kind}) for kind in ('response.failed', 'response.incomplete', 'error')] + [
            b'data: {\n', wire([]), wire({}), wire({'type': 1}), wire({'type': 'response.output_item.done'}),
            wire({'type': 'response.output_item.added', 'item': {'type': 'function_call'}})]:
            with self.subTest(prefix=prefix), self.assertRaises(ValueError):
                self.parse(prefix, wire(completed([message()])))

    def test_text_limit(self):
        for length in (4000, 4001):
            text = 'é' * length
            for events in [(completed([message(text)]),), (done(message(text)), completed(None))]:
                with self.subTest(length=length, format=events[-1]['response']['output'] is None):
                    if length == 4000:
                        self.assertEqual(self.parse(wire(*events)), text)
                    else:
                        with self.assertRaises(ValueError):
                            self.parse(wire(*events))

    def test_byte_limit(self):
        for end in [wire(completed([message()])), wire(done(message()), completed(None))]:
            padding = b':' * (262144 - len(end) - 1) + b'\n'
            self.assertEqual(self.parse(padding, end), 'proposal')
            with self.assertRaises(ValueError):
                self.parse(b':' + padding, end)

    def test_deadline(self):
        for events in [(completed([message()]),), (done(message()), completed(None))]:
            self.clock.side_effect = (0, 45)
            with self.assertRaises(ValueError):
                self.parse(wire(*events))
