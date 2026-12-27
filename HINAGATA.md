# ひな形の版と使い方

## 新しいゲームの始め方
1. プロジェクトの claude/new-repo.md のリンクで、空のリポジトリを作ってもらう
2. ひな形を写して名前を入れかえる
```
git clone --depth 1 https://github.com/juice0402/game-hinagata.git <リポジトリ名>
cd <リポジトリ名> && rm -rf .git
node tools/new-game.mjs <記号> "<名前>"
node tools/build.mjs && npm test
git init -b main && git add -A && git commit -m "ひな形 v<版> から始める"
```
3. add_repo でつないで push。見本の src/game/ と src/data/game.js は、最初の画面ができたら消す（setupGame と shotSave の形は残す）
- new-game.mjs が入れかえる物：config.js の id と name・src/index.html の名前・CLAUDE.md（tools/new-game/CLAUDE.md から）・RELEASES.md の名前・docs/kobo の見本の id・package.json の名前。HINAGATA.md と tools/new-game/ は消す

## ひな形の直し方
- ひな形を直したら、下に版と1行。いまのゲームには自動で入らない（ほしい部品だけ、そのゲームのチャットが写す）

## 版
- v1.4・2026-12-27：画面：iPhone のブラウザで、キーボードが出ると「縦にしてね」の札が出て字が打てない → 字を打つ欄（どの欄でも）にいる間は高さを止める（document の focusin・focusout・欄から欄へ移っても止めたまま）・指でさわる端末は、幅が同じまま高さだけがちぢんでも縦のまま（本当に横にしたら今までどおり札が出る・パソコンは同じ）。確かめ tools/muki.py を足した（CI にも・ゲームのチャットからの知らせ）
- v1.3・2026-12-25：音：曲（BGM）を読みこむ間に同じ曲をもう一度たのむとループが2本鳴る → startBgm に通し番号を足して、いちばん新しい頼みだけ鳴らす（ゲームのチャットからの知らせ）。tests/sound.test.mjs を足した（テスト83こ）
- v1.2・2026-12-13：総点検（art-irai #828・Codex の報告 #829）の直し：ずっと1回だけのごほうび grant は印を消さない（上限に届いたら新しい id を受けない）・1回の遊びの結果は grantRun に分けた・2本の指は別々に数える作りをコメントに正しく書いた
- v1.1・2026-12-13：テストを78こに・連打（mash.py）・セーブ（savecheck.py）・重さ（perf.py）の道具（Codex のお手伝い art-irai #825・#826 をぽぽちが動かして直した）
- v1.0・2026-12-13：はじめの形（ビルド・セーブ・操作・画面・音・連打の守り・アプリのつなぎ・shot.py・見本のゲーム）
