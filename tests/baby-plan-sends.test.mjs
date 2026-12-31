import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../your-2027-baby-plan.html (FINAL v2, anonymous answers, 24 Dec 2026)', import.meta.url), 'utf8');
const script = html.match(/<script>\s*([\s\S]*?)<\/script>\s*<\/body>/i)[1];
const setup = script.slice(0, script.indexOf(' var questionsStarted=false;')).replace('AGENCY_ANON_ENDPOINT', '/api/baby-plan/anonymous') + '\n globalThis.planTest={sendAnonOnLeave,sendAnonIfComplete,st};})();';

function page(initial = {}, steps = []) {
  const beacons = [], fetches = [], listeners = {}, status = { textContent: '' };
  const context = {
    window: { crypto: { randomUUID: () => '12345678-1234-1234-1234-123456789abc' }, addEventListener: (name, fn) => { listeners[name] = fn; } },
    crypto: { randomUUID: () => '12345678-1234-1234-1234-123456789abc' },
    document: { visibilityState: 'visible', querySelector: () => ({ appendChild: () => {} }), querySelectorAll: (selector) => selector === '.it' ? steps : [], createElement: () => ({ setAttribute: () => {} }), addEventListener: (name, fn) => { listeners[name] = fn; } },
    localStorage: { getItem: () => JSON.stringify({ t: {}, a: {}, u: null, id: 'same-anon-id', anon: true, m: 'quick', ...initial }), setItem: () => {} },
    navigator: { sendBeacon: (url, body) => { beacons.push({ url, body }); return true; } },
    fetch: (url, options) => { fetches.push({ url, options }); return Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve('Accepted') }); },
    URLSearchParams, Blob, Date, Math, Promise, String, Object, Error, parseFloat,
  };
  vm.runInNewContext(setup, context);
  return { ...context.planTest, beacons, fetches, listeners, context, status };
}

test('empty and opted out visits do not send on either leave event', () => {
  const empty = page();
  empty.context.document.visibilityState = 'hidden';
  empty.listeners.visibilitychange(); empty.listeners.pagehide();
  assert.equal(empty.beacons.length, 0);
  const optedOut = page({ a: { when: 'now' }, anon: false });
  optedOut.listeners.pagehide();
  assert.equal(optedOut.beacons.length, 0);
});

test('partial answers send once with the existing ID, plan and question count', async () => {
  const visit = page({ a: { when: 'now', stage: 'trying' }, m: 'full' });
  visit.context.document.visibilityState = 'hidden';
  visit.listeners.visibilitychange(); visit.listeners.pagehide();
  assert.equal(visit.beacons.length, 1);
  assert.equal(visit.beacons[0].body.type, 'application/x-www-form-urlencoded');
  const fields = new URLSearchParams(await visit.beacons[0].body.text());
  assert.equal(fields.get('Anonymous ID (random, not linked to a name)'), 'same-anon-id');
  assert.equal(fields.get('plan'), 'full');
  assert.equal(fields.get('questions_answered'), '2');
  assert.equal(fields.get('When to start trying'), 'now');
});

test('a marked step qualifies for leave send and completion retains its send', async () => {
  const step = { getAttribute: (name) => name === 'data-id' ? 'P1' : '1', classList: { contains: () => false } };
  const visit = page({ t: { P1: 'd' } }, [step]);
  visit.sendAnonIfComplete();
  await Promise.resolve(); await Promise.resolve();
  assert.equal(visit.fetches.length, 1);
  const completion = new URLSearchParams(visit.fetches[0].options.body);
  assert.equal(completion.get('plan'), 'quick');
  assert.equal(completion.get('questions_answered'), '0');
  assert.equal(completion.get('Steps done (count)'), '1');
  visit.listeners.pagehide();
  assert.equal(visit.beacons.length, 1);
  const leaving = new URLSearchParams(await visit.beacons[0].body.text());
  assert.equal(leaving.get('Anonymous ID (random, not linked to a name)'), completion.get('Anonymous ID (random, not linked to a name)'));
});
