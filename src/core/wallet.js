// お金とごほうび。足し引きはここだけでする（整数・マイナスにならない・上限・NaN を入れない）
// - add(n)：足す／spend(n, give)：足りるときだけ引いて give() を呼ぶ（give がエラーなら引いた分をもどす）
// - grant(id, fn)：同じ id のごほうびは1回だけ（印をセーブに残す＝連打しても・開きなおしても2回入らない）
import { CONFIG } from '../data/config.js';
import { data, markDirty } from './save.js';
import { note } from './log.js';

const whole = (n) => (typeof n === 'number' && Number.isFinite(n) ? Math.trunc(n) : 0);

export function coin() { return data.wallet.coin; }

export function add(n) {
  n = whole(n);
  if (n <= 0) return false;
  data.wallet.coin = Math.min(CONFIG.maxCoin, data.wallet.coin + n);
  markDirty();
  return true;
}

export function spend(n, give) {
  n = whole(n);
  if (n <= 0 || data.wallet.coin < n) return false;
  data.wallet.coin -= n;
  try { if (give) give(); } catch (e) {
    data.wallet.coin += n;
    note('error', `買う：${e && e.message}（お金はもどした）`);
    return false;
  }
  markDirty();
  return true;
}

export function granted(id) { return data.got[id] === 1; }

export function grant(id, fn) {
  if (!/^[\w-]{1,64}$/.test(String(id))) { note('error', `grant の id が使えない：${id}`); return false; }
  if (data.got[id] === 1) return false;
  data.got[id] = 1;
  try { if (fn) fn(); } catch (e) {
    delete data.got[id];
    note('error', `ごほうび ${id}：${e && e.message}`);
    return false;
  }
  // 印がふえすぎたら古い方から消す（形の表の上限 500 と同じ）
  const keys = Object.keys(data.got);
  if (keys.length > 500) for (const k of keys.slice(0, keys.length - 500)) delete data.got[k];
  markDirty();
  return true;
}
