import { randomUUID } from 'node:crypto';

export class FormUnavailable extends Error {}
export class DeliveryFailed extends Error {}

const failed = () => new DeliveryFailed('Owner question delivery failed or is unverified. Stop without re-asking or using chat fallback. No answer or approval was received.');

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

const cancelled = () => Error('Owner question canceled. No answer or approval was received.');

export class OwnerQuestions {
  constructor(send, locale = 'en', invoked = () => {}) {
    this.send = send;
    this.locale = locale;
    this.invoked = invoked;
    this.pending = new Map();
    this.active = new Map();
    this.supported = false;
  }
  initialize(capabilities) {
    const elicitation = capabilities?.elicitation;
    const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
    this.supported = object(elicitation) && (Object.keys(elicitation).length === 0 || object(elicitation.form));
  }
  respond(message) {
    const waiting = this.pending.get(message.id);
    if (!waiting) return false;
    this.pending.delete(message.id);
    if (message.error) waiting.reject(failed());
    else waiting.resolve(message.result);
    return true;
  }
  async ask(args, requestId, timeoutMs) {
    if (this.supported) this.invoked();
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
    // A response removes its transport entry before the next stage can open.
    const state = { cancelled: false };
    this.active.set(requestId, state);
    const request = async field => {
      if (state.cancelled) throw cancelled();
      const result = await new Promise((resolve, reject) => {
        const id = `fkit-owner-${randomUUID()}`;
        state.id = id;
        const timer = timeoutMs && setTimeout(() => {
          this.pending.delete(id);
          reject(failed());
        }, timeoutMs);
        const settle = callback => value => {
          clearTimeout(timer);
          callback(value);
        };
        this.pending.set(id, { resolve: settle(resolve), reject: settle(reject) });
        try {
          this.send({ jsonrpc: '2.0', id, method: 'elicitation/create', params: { mode: 'form', message: args.question, requestedSchema: { type: 'object', properties: { answer: field }, required: ['answer'] } } });
        } catch {
          this.pending.get(id)?.reject(failed());
          this.pending.delete(id);
        }
      });
      if (state.cancelled) throw cancelled();
      if (!['accept', 'cancel', 'decline'].includes(result?.action)) throw Error('Invalid owner response. No answer or approval may be inferred.');
      return result;
    };
    try {
      const result = await request(answer);
      if (result.action !== 'accept') return { action: result.action, answered: false, instruction: 'No approval or answer received. Keep dependent work stopped.' };
      const choice = result.content?.answer;
      if (typeof choice !== 'string' || !choice.trim() || (answer.enum && !answer.enum.includes(choice))) throw Error('Invalid owner response. No approval may be inferred.');
      let comment = '', kind;
      if (options.length && choice === explanation) {
        return { action: 'accept', answered: false, kind: 'explain', answer: choice, comment, instruction: 'Explain fully in chat and end the turn without asking again. No approval received.' };
      }
      // This CLI cannot submit an empty optional text field, so only request text when needed.
      if (options.length && choice === labels.custom) {
        kind = 'custom';
        const text = await request({ type: 'string', title: labels.text, minLength: 1 });
        if (text.action !== 'accept') return { action: text.action, answered: false, instruction: 'No custom answer or approval received. Keep dependent work stopped.' };
        if (typeof text.content?.answer !== 'string' || !text.content.answer.trim()) return { action: 'accept', answered: false, instruction: 'No custom answer received. Keep dependent work stopped.' };
        comment = text.content.answer;
      }
      return { action: 'accept', answered: true, answer: choice, comment, kind, instruction: 'Relay exactly. For kind=custom use comment verbatim as the typed response. A custom option alone, question, request for explanation, or alternative is not approval of a plan.' };
    } finally {
      this.active.delete(requestId);
    }
  }
  close() {
    for (const id of this.active.keys()) this.cancel(id);
  }
  cancel(requestId) {
    const state = this.active.get(requestId);
    if (!state) return;
    state.cancelled = true;
    this.pending.get(state.id)?.reject(cancelled());
    this.pending.delete(state.id);
  }
}
