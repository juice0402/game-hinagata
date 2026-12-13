// セーブの形（型・範囲・既定の値）。ここにない項目は読みこむときに捨てる
// 形を変えるときは config.js の saveVersion を1つ上げ、save-migrate.js に移しかえを足し、tests/fixtures に前の版のセーブを置く
import { int, bool, str, map } from '../core/shape.js';

export const SAVE_SHAPE = {
  wallet: { coin: int(0, 999999999) },   // お金（wallet.js だけが足し引きする）
  got: map(int(0, 1), 500),              // 1回だけのごほうびの印（wallet.grant）
  ach: map(int(0, 1), 100),              // 取った実績（app.achieve）
  best: int(0, 999999999),               // 最高記録
  plays: int(0, 999999999),              // 遊んだ回数
  items: map(int(0, 99), 200),           // 持っている物
  color: str(16, 'red', ['red', 'blue', 'gold']),   // 見本：玉の色
  tutorial: bool(false),                 // 案内を見たか
  lastAt: int(0, 9999999999999),         // 前にセーブした時刻（留守の時間を数える）
};

// 設定（「最初から」で消さない・別のキー <id>.opt）
export const OPT_SHAPE = {
  mute: bool(false),
  bgm: int(0, 100, 60),
  se: int(0, 100, 80),
};
