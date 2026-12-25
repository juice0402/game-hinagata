// 音：曲（BGM）は いつも1本だけ（読みこむ間に たのみなおしても 重ならない）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fakeStorage, wait } from './helpers.mjs';

// にせの Web Audio（鳴らした曲の数だけ数える）
const started = [];
const param = () => ({ value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
class FakeAudio {
  constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 8000; this.destination = {}; }
  createGain() { return { gain: param(), connect() {} }; }
  createBufferSource() {
    const s = { buffer: null, loop: false, stopped: false, connect() {}, start() { started.push(s); }, stop() { s.stopped = true; } };
    return s;
  }
  decodeAudioData(raw, ok) { ok({ name: 'buf' }); }
  addEventListener() {}
  resume() { return Promise.resolve(); }
  suspend() { return Promise.resolve(); }
}
const playing = () => started.filter((s) => !s.stopped).length;

globalThis.localStorage = fakeStorage();
globalThis.document = { hidden: false, addEventListener() {}, removeEventListener() {}, getElementById: () => null };
globalThis.window = { AudioContext: FakeAudio, __MEDIA_URL: { song: 'assets/song.mp3', song2: 'assets/song2.mp3' } };
globalThis.addEventListener = () => {};
globalThis.fetch = async () => { await wait(20); return { arrayBuffer: async () => new ArrayBuffer(8) }; };   // 読みこみに少しかかる曲のファイル

const { unlock, bgm, soundState } = await import('../src/core/sound.js');

test('読みこむ間に 同じ曲をもう一度たのんでも ループは1本', async () => {
  unlock();
  bgm('song'); bgm(null); bgm('song');
  await wait(60);
  assert.equal(playing(), 1);
  assert.equal(soundState().bgm, 'song');
});

test('曲をかえたら 前の曲は止まって 新しい曲が1本', async () => {
  bgm('song2');
  await wait(60);
  assert.equal(playing(), 1);
  assert.equal(started.at(-1).stopped, false);
  assert.equal(soundState().bgm, 'song2');
});

test('読みこむ間に止めたら 鳴らない', async () => {
  bgm(null); bgm('song2'); bgm(null);
  await wait(60);
  assert.equal(playing(), 0);
});
