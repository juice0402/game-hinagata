// 連打の守り：同じボタンの連打・処理中・エラーのあと・処理中の印が自動でほどける
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fakeButton, wait } from './helpers.mjs';
import { CONFIG } from '../src/data/config.js';
import { act, busy, isBusy } from '../src/core/guard.js';

test('同じボタンを速く2回押しても1回', async () => {
  const b = fakeButton();
  let n = 0;
  act(b, () => { n++; });
  await b.click(); await b.click();
  assert.equal(n, 1);
});

test('間をあければ、また押せる', async () => {
  const b = fakeButton();
  let n = 0;
  act(b, () => { n++; }, { gap: 20 });
  await b.click(); await wait(30); await b.click();
  assert.equal(n, 2);
});

test('中身がエラーでも、ボタンはもどる', async () => {
  const b = fakeButton();
  let n = 0;
  act(b, () => { n++; throw new Error('x'); }, { gap: 0 });
  await b.click();
  assert.equal(b.classList.has('is-acting'), false);
  await b.click();
  assert.equal(n, 2);
});

test('処理中（Promise）は受けない・終わったらもどる', async () => {
  const b = fakeButton();
  let n = 0, done;
  act(b, () => { n++; return new Promise((ok) => { done = ok; }); }, { gap: 0 });
  const first = b.click();
  await b.click();
  assert.equal(n, 1);
  done(); await first;
  await b.click();
  assert.equal(n, 2);
});

test('処理中の印は自動でほどける（止まったままにならない）', async () => {
  const t = CONFIG.busyTimeoutMs;
  CONFIG.busyTimeoutMs = 30;
  try {
    busy('load');
    assert.equal(isBusy('load'), true);
    await wait(60);
    assert.equal(isBusy('load'), false);
  } finally { CONFIG.busyTimeoutMs = t; }
});
