// セーブ：読み書き・こわれた値・こわれた JSON・前の版からの移しかえ・?scene= のときは書かない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fakeStorage } from './helpers.mjs';
import { CONFIG } from '../src/data/config.js';
import { MIGRATE } from '../src/data/save-migrate.js';
import { load, data, opt, saveNow, saveKey, resetAll, awayMs, saveOpt } from '../src/core/save.js';

const K = () => saveKey();
const put = (obj) => JSON.stringify({ v: CONFIG.saveVersion, at: 1, data: obj });

test('はじめて：既定の値で始まる', () => {
  globalThis.localStorage = fakeStorage();
  assert.equal(load(), 'new');
  assert.equal(data.wallet.coin, 0);
  assert.equal(data.color, 'red');
});

test('書いて読みなおすと同じ', () => {
  globalThis.localStorage = fakeStorage();
  load();
  data.wallet.coin = 123; data.items.blue = 1;
  saveNow();
  data.wallet.coin = 0;
  assert.equal(load(), 'loaded');
  assert.equal(data.wallet.coin, 123);
  assert.equal(data.items.blue, 1);
});

test('こわれた値はそろえる（NaN・マイナス・大きすぎ・型ちがい・知らない項目）', () => {
  globalThis.localStorage = fakeStorage({ [K()]: put({ wallet: { coin: -5 }, best: 1e20, plays: 'x', color: 'purple', hack: 1, items: { ok: 3, 'bad key!': 1 } }) });
  load();
  assert.equal(data.wallet.coin, 0);
  assert.equal(data.best, 999999999);
  assert.equal(data.plays, 0);
  assert.equal(data.color, 'red');
  assert.equal('hack' in data, false);
  assert.deepEqual(data.items, { ok: 3 });
});

test('こわれた JSON は .broken に写して新しく始める（止まらない）', () => {
  const s = fakeStorage({ [K()]: '{"v":1,"data":{' });
  globalThis.localStorage = s;
  assert.equal(load(), 'broken');
  assert.equal(s.getItem(`${K()}.broken`), '{"v":1,"data":{');
  assert.equal(data.wallet.coin, 0);
});

test('前の版のセーブ（tests/fixtures/save-v1.json）が読める', () => {
  const text = readFileSync(new URL('./fixtures/save-v1.json', import.meta.url), 'utf8');
  globalThis.localStorage = fakeStorage({ [saveKey(1)]: text });
  const st = load();
  assert.ok(['loaded', 'migrated'].includes(st));
  assert.equal(data.wallet.coin, 345);
  assert.equal(data.best, 58);
});

test('版を上げたら、前の版のキーから移しかえる（前のキーは残す）', () => {
  const v = CONFIG.saveVersion;
  CONFIG.saveVersion = v + 1;
  MIGRATE[v] = (d) => ({ ...d, wallet: { coin: (d.wallet?.coin || 0) * 2 } });
  try {
    const s = fakeStorage({ [saveKey(v)]: JSON.stringify({ v, at: 1, data: { wallet: { coin: 10 } } }) });
    globalThis.localStorage = s;
    assert.equal(load(), 'migrated');
    assert.equal(data.wallet.coin, 20);
    assert.ok(s.getItem(saveKey(v + 1)));
    assert.ok(s.getItem(saveKey(v)));
  } finally {
    CONFIG.saveVersion = v;
    delete MIGRATE[v];
  }
});

test('?scene= のとき（off）は読まない・書かない', () => {
  const s = fakeStorage({ [K()]: put({ wallet: { coin: 99 } }) });
  globalThis.localStorage = s;
  assert.equal(load({ off: true }), 'off');
  assert.equal(data.wallet.coin, 0);
  data.wallet.coin = 5;
  assert.equal(saveNow(), false);
  assert.equal(JSON.parse(s.getItem(K())).data.wallet.coin, 99);
});

test('書けない端末（容量いっぱい）でも止まらない', () => {
  globalThis.localStorage = fakeStorage({}, { full: true });
  load();
  assert.equal(saveNow(), false);
});

test('最初から：セーブは消えて、設定は残る', () => {
  globalThis.localStorage = fakeStorage();
  load();
  opt.bgm = 10; saveOpt();
  data.wallet.coin = 50; saveNow();
  resetAll();
  load();
  assert.equal(data.wallet.coin, 0);
  assert.equal(opt.bgm, 10);
});

test('留守の時間：時計が戻ってもマイナスにならない・上限つき', () => {
  globalThis.localStorage = fakeStorage({ [K()]: put({ lastAt: 5000 }) });
  load({ now: 1000 });
  assert.equal(awayMs(), 0);
  globalThis.localStorage = fakeStorage({ [K()]: put({ lastAt: 1 }) });
  load({ now: 1e12 });
  assert.equal(awayMs(), CONFIG.offlineMaxHours * 3600e3);
});
