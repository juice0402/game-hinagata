// 操作の判定：タップ・スワイプ・どちらでもない・スティックの向き
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, stickVec, STICK_R } from '../src/core/input.js';

test('少し動いた短いタッチはタップ', () => {
  assert.deepEqual(classify(3, 4, 120), { type: 'tap' });
});

test('長く押したらタップにしない', () => {
  assert.equal(classify(0, 0, 900), null);
});

test('速く大きく動かしたらスワイプ（向きつき）', () => {
  assert.deepEqual(classify(80, 10, 200), { type: 'swipe', dir: 'right' });
  assert.deepEqual(classify(-5, -60, 200), { type: 'swipe', dir: 'up' });
});

test('スワイプを使わないゲームでは、スワイプにしない', () => {
  assert.equal(classify(80, 10, 200, false), null);
});

test('スティックは半径でいっぱい・小さな動きは0', () => {
  assert.deepEqual(stickVec(1, 1), { x: 0, y: 0 });
  const v = stickVec(STICK_R * 3, 0);
  assert.equal(v.x, 1);
  assert.equal(v.y, 0);
});
