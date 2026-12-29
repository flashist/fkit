import { randomUUID } from 'node:crypto';

export class FormUnavailable extends Error {}
export class DeliveryFailed extends Error {}

const failed = (reason = 'delivery failed or is unverified') =>
  new DeliveryFailed(`Owner question ${reason}. No answer or approval was received. Pause dependent work.`);

const builtins = new Map([
  ['en', { answer: 'Your answer', custom: 'Write another answer', text: 'Write your answer', explanation: 'Explain more, then ask again' }],
  ['ru', { answer: 'Ваш ответ', custom: 'Написать свой ответ', text: 'Напишите свой ответ', explanation: 'Объяснить подробнее, затем спросить снова' }],
]);

export const formFields = {
  question: { type: 'string' },
  explanation: { type: 'string', description: 'Exact localized standing option, last among decision options.' },
  labels: {
    type: 'object', additionalProperties: false, required: ['answer', 'custom', 'text'],
    description: 'For languages other than English or Russian supply the localized answer title, custom option and text field title.',
    properties: { answer: { type: 'string' }, custom: { type: 'string' }, text: { type: 'string' } },
  },
};

function formLabels(locale, supplied) {
  const labels = builtins.get(locale);
  if (labels && supplied === undefined) return labels;
  const valid = value => typeof value === 'string' && value.trim() && value.length <= 120 && !/[\p{C}\p{Zl}\p{Zp}]/u.test(value);
  if (!supplied || Object.keys(supplied).length !== 3 || !['answer', 'custom', 'text'].every(key => valid(supplied[key]))) {
    throw Error('Supply short localized labels for answer, custom and text');
  }
  return labels ?? supplied;
}

const cancelled = () => Error('Owner question canceled. No answer or approval was received. Stop the decision.');
const invalidResponse = () => Error('Invalid owner response. No answer or approval may be inferred.');
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function terminalReply(message) {
  if (message.jsonrpc !== '2.0' || 'method' in message) return false;
  if (!('error' in message)) return object(message.result);
  return !('result' in message) && object(message.error) &&
    Number.isInteger(message.error.code) && typeof message.error.message === 'string';
}

export class OwnerQuestions {
  constructor(send, locale = 'en', invoked = () => {}) {
    this.send = send;
    this.locale = locale;
    this.invoked = invoked;
    this.pending = new Map();
    this.settledOwnerForms = new Set();
    this.active = new Map();
    this.supported = false;
  }
  initialize(capabilities) {
    const elicitation = capabilities?.elicitation;
    this.supported = object(elicitation) && (Object.keys(elicitation).length === 0 || object(elicitation.form));
  }
  respond(message, observer) {
    const reply = 'result' in message || 'error' in message;
    if (!reply && typeof message.method === 'string') return false;
    const waiting = this.pending.get(message.id);
    if (!waiting) {
      if (this.settledOwnerForms.has(message.id)) {
        if (observer?.alive()) {
          const state = this.active.values().next().value;
          const step = state?.id === message.id ? state.step : 'menu';
          observer.event(step, 'ingress');
          observer.event(step, 'stale');
        }
        return true;
      }
      return reply && (typeof message.method !== 'string' || !message.method);
    }
    waiting.respond(message);
    return true;
  }
  assertCanAsk({ ownerForm = false } = {}) {
    if (this.active.size && (ownerForm || [...this.active.values()].some(state => state.ownerForm))) {
      throw Error('An owner question is still active. Wait for it to end.');
    }
  }
  async ask(args, requestId, timeoutMs, { ownerForm = false, observer } = {}) {
    this.assertCanAsk({ ownerForm });
    if (this.supported) {
      try { this.invoked(); }
      catch (error) {
        if (ownerForm) throw failed();
        throw error;
      }
    }
    if (!args || typeof args.question !== 'string' || !args.question.trim() || args.question.length > 8000) throw Error('Expected a concise owner question');
    const options = args.options ?? [];
    if (!Array.isArray(options) || options.length > 4 || options.some(x => typeof x !== 'string' || !x.trim() || x.length > 1000) ||
      new Set(options.map(x => x.trim().normalize())).size !== options.length) throw Error('Expected up to four distinct answer options');
    if (args.explanation !== undefined && (!options.length || args.explanation !== options.at(-1))) throw Error('The explanation option must come last');
    if (!this.supported) throw new FormUnavailable('This session exposes no usable automatic owner dialogue. The client does not advertise MCP form support. State the decision and choices explicitly and wait. No approval was received.');
    const labels = formLabels(this.locale, args.labels);
    const explanation = args.explanation ?? labels.explanation;
    if (options.length && !explanation) throw Error('Supply the exact localized explanation option last');
    if (explanation && options.includes(explanation) && options.at(-1) !== explanation) throw Error('The explanation option must come last');
    if (options.some(x => x.trim().normalize() === labels.custom.trim().normalize())) throw Error('The custom answer option is reserved');
    const answer = { type: 'string', title: labels.answer };
    if (options.length) answer.enum = [...options, labels.custom];
    const state = { cancelled: false, ownerForm, observer };
    this.active.set(requestId, state);
    const request = async (field, step) => {
      if (observer) state.step = step;
      if (state.cancelled) throw cancelled();
      const result = await new Promise((resolve, reject) => {
        const id = `fkit-owner-${randomUUID()}`;
        state.id = id;
        const deadline = timeoutMs && performance.now() + timeoutMs;
        const settle = (callback, value, withdraw = false) => {
          if (!this.pending.delete(id)) return;
          if (ownerForm) this.settledOwnerForms.add(id);
          clearTimeout(timer);
          observer?.event(step, 'removed');
          if (withdraw) {
            try {
              observer?.event(step, 'withdraw');
              const written = this.send({ jsonrpc: '2.0', method: 'notifications/cancelled', params: { requestId: id } });
              observer?.event(step, written ? 'withdraw-written' : 'withdraw-backpressure');
            } catch { observer?.event(step, 'withdraw-failed'); }
          }
          callback(value);
          observer?.event(step, callback === resolve ? 'resolved' : 'rejected');
        };
        const timer = timeoutMs && setTimeout(() => {
          observer?.event(step, 'timer');
          settle(reject, failed('timed out'), true);
        }, timeoutMs);
        this.pending.set(id, {
          cancel: withdraw => settle(reject, cancelled(), withdraw),
          respond: message => {
            const terminal = terminalReply(message);
            if (ownerForm) {
              const expired = deadline && performance.now() >= deadline;
              observer?.event(step, 'ingress');
              observer?.event(step, 'matched');
              observer?.event(step, terminal ? 'valid-envelope' : 'invalid-envelope');
              if (expired) observer?.event(step, 'deadline');
              if (terminal && 'error' in message) observer?.event(step, 'rpc-error');
              if (expired && terminal && ['cancel', 'decline'].includes(message.result?.action)) return settle(reject, cancelled());
              if (expired) return settle(reject, failed('timed out'), !terminal);
            }
            if (!terminal) return settle(reject, ownerForm ? failed() : invalidResponse(), true);
            if (message.error) settle(reject, failed());
            else settle(resolve, message.result);
          },
        });
        observer?.event(step, 'registered');
        try {
          observer?.event(step, 'dispatch');
          const written = this.send({ jsonrpc: '2.0', id, method: 'elicitation/create', params: { mode: 'form', message: args.question, requestedSchema: { type: 'object', properties: { answer: field }, required: ['answer'] } } });
          observer?.event(step, written ? 'written' : 'backpressure');
        } catch {
          observer?.event(step, 'write-failed');
          settle(reject, failed());
        }
      });
      if (state.cancelled) throw cancelled();
      if (!['accept', 'cancel', 'decline'].includes(result?.action)) {
        observer?.event(step, 'invalid-action');
        if (ownerForm) throw failed('response was unusable');
        throw invalidResponse();
      }
      observer?.event(step, 'valid-action');
      return result;
    };
    try {
      const result = await request(answer, 'menu');
      if (ownerForm && state.cancelled) throw cancelled();
      if (result.action !== 'accept') return { action: result.action, answered: false, instruction: 'No approval or answer received. Keep dependent work stopped.' };
      const choice = result.content?.answer;
      if (typeof choice !== 'string' || !choice.trim() || (answer.enum && !answer.enum.includes(choice))) {
        observer?.event('menu', 'invalid-answer');
        if (ownerForm) throw failed('response was unusable');
        throw Error('Invalid owner response. No approval may be inferred.');
      }
      observer?.event('menu', 'valid-answer');
      let comment = '', kind;
      if (options.length && choice === explanation) {
        return { action: 'accept', answered: false, kind: 'explain', answer: choice, comment, instruction: 'Explain fully in chat and end the turn without asking again. No approval received.' };
      }
      // This CLI cannot submit an empty optional text field, so only request text when needed.
      if (options.length && choice === labels.custom) {
        kind = 'custom';
        const text = await request({ type: 'string', title: labels.text, minLength: 1 }, 'text');
        if (ownerForm && state.cancelled) throw cancelled();
        if (text.action !== 'accept') return { action: text.action, answered: false, instruction: 'No custom answer or approval received. Keep dependent work stopped.' };
        if (typeof text.content?.answer !== 'string' || !text.content.answer.trim()) {
          observer?.event('text', 'invalid-answer');
          if (ownerForm) throw failed('response was unusable');
          return { action: 'accept', answered: false, instruction: 'No custom answer received. Keep dependent work stopped.' };
        }
        observer?.event('text', 'valid-answer');
        comment = text.content.answer;
      }
      return { action: 'accept', answered: true, answer: choice, comment, kind, instruction: 'Relay exactly. For kind=custom use comment verbatim as the typed response. A custom option alone, question, request for explanation, or alternative is not approval of a plan.' };
    } catch (error) {
      if (ownerForm && state.cancelled) throw cancelled();
      throw error;
    } finally {
      if (this.active.get(requestId) === state) this.active.delete(requestId);
      observer?.event(state.step, 'cleanup');
      observer?.event(state.step, 'complete');
    }
  }
  close() {
    for (const id of this.active.keys()) this.cancel(id, false);
  }
  cancel(requestId, withdraw = true) {
    const state = this.active.get(requestId);
    if (!state) return;
    state.cancelled = true;
    state.observer?.event(state.step, 'cancelled');
    this.pending.get(state.id)?.cancel(withdraw);
  }
}
