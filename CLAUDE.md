# game-hinagata（ゲームのひな形）

全ゲーム共通のひな形（2D・DOM の画面のゲームの土台）と、部品をぜんぶ使う見本の小さなゲーム。担当は【hinagata】（メインは Claude・Codex は決めた範囲だけのお手伝い）。仕様はプロジェクトの資料 claude/hinagata-spec.md。新しいゲームの始め方と版は HINAGATA.md。3D のゲームは【voxel】のエンジン。

## まず読む
- docs/MAP.md（地図）→ 検索 → その範囲だけ読む → Edit で変わる所だけ（プロジェクトの claude/code-rules.md）

## 決まり
- 外の部品なし：ゲームの中と tools/build.mjs は Node の標準だけ（package.json に dependencies を足さない）。確かめの道具だけ Python の playwright と Pillow
- index.html は自動（`node tools/build.mjs`）。src を直したら作りなおしてコミット（CI と npm test が --check で見る）
- 書き方はビルドの決まり（docs/MAP.md）。1ファイル400行まで。base64 を src に書かない
- src/core はひな形の部品：どのゲームでも同じ形。ゲームごとの物は src/game と src/data に
- 連打の守り（審査の人は iPad で連打する）：ボタンは act・お金は wallet（spend・grant・grantRun）・場面は go・案内は guide（画面をふさがない）
- セーブの項目を足すだけなら版はそのまま。名前や意味を変える・消すときは config.js の saveVersion を上げ、save-migrate.js と tests/fixtures/save-v<前の版>.json
- 見た目：色と角は base.css の :root の変数。ピル型のボタン・ななめの付箋・大きな角丸・AI っぽい絵文字・backdrop-filter は使わない
- 確かめ：`npm test`・`python3 tools/shot.py --sizes all`（9つの大きさ）。直したら HINAGATA.md の版に1行
- 公開・ライセンスなし。ほかのゲームの名前や「〇〇風」を、コード・コメント・issue・PR に書かない
- マージはしょーくんがこのチャットで「ここでマージして」と言ったとき（マージコミット・sha つき）。夜の作業の対象ではない
