このリポジトリの `projects/research-plan-revision/` について、1回分の作業サイクルを行ってください。

## 前提
- まず `CLAUDE.md` を読み、その「絶対ルール」と「1回の実行の流れ」に従ってください。
- 研究の内容は `perception-control/` にあります。`perception-control/CLAUDE.md`（用語・理論・立場）、`perception-control/HANDOFF.md`、`perception-control/docs/05_改訂案_実験計画のオンライン化.md`、`perception-control/stimulus/README.md` を読んでから作業してください。
- 現在時刻を日本時間（JST）で確認してください（`TZ=Asia/Tokyo date`）。`CHARTER.md` の運用期間外なら作業せずに `STATUS.md` に記録して終えてください。
- `CHARTER.md` がまだ【】のまま、または `source/` に原本がない場合は、作業せずに `STATUS.md` の「利用者への質問」にその旨を書いて終えてください。
- 利用者の Mac（Zotero）にはアクセスしません。文献は Web で確かめます。

## 今回の作業（1つだけ）
次の順に確認し、最初に当てはまるものを1つだけ行います。

0. 今日（JST）が `CHARTER.md` の最終日で、`FINAL_PROPOSAL.md` がまだない → **最終提案版を作る**（下の「最終提案版」）。
1. `WORKING_DRAFT.md` の本文がまだ「（初回の実行で作成）」のまま → 冒頭の説明を残して原本の内容をコピーする。原本と改訂案（05）を読み、`ISSUES.md` に次の2種類を列挙する（この回は提案を作らない）。
   - 論点（I-01〜）：非現実的かもしれない想定。最大10件。改訂案で既に扱った点も、根拠の確認が要るなら含める。
   - デモ作業（D-01〜）：実験のデモを作る作業。最大5件。下の「デモ」を参照。
2. `判定: Yes` で `状態: 判定待ち` の提案がある → それを `WORKING_DRAFT.md` に反映し、`状態: 反映済み` にする（新しい論点の検討はこの回はしない）。
3. 直前の `LOG.md` の作業がデモ作業でなく、`ISSUES.md` に「未着手」のデモ作業がある → 一番上のデモ作業を1件、`executor` サブエージェントに依頼する。
4. それ以外 → `ISSUES.md` の一番上の「未着手」の論点を1件選び、`executor` サブエージェントに次を依頼する。
   - 同じ分野・同種の研究（特にオンラインの心理物理実験）が、その点で実際にどの程度の厳密さ・規模・期間で行われているかを調べる。
   - 調べた先行研究（できれば3件以上）を根拠に、`CHARTER.md` の「現実性の判断基準」に合う修正案を作る。
   - 修正案は `PROPOSALS.md` に提案として追記する（最大2件、判定は `未`）。原本も `WORKING_DRAFT.md` も直接は変えない。
   - 未着手の論点がなく、未着手のデモ作業があれば、デモ作業を行う。どちらもなければ、判定待ちの提案どうしの矛盾を点検し、`STATUS.md` に記録して終える。

## デモ
- 置き場所：`perception-control/demo/`。1つの `index.html` をブラウザで開けば動くようにする（jsPsych 8 を CDN から読み込む。サーバーは不要）。
- 刺激は `perception-control/stimulus/schultz2013.js` を使う。刺激のコードは変えない（必要なら提案にする）。`file://` で開くと ES module の import が使えないので、`perception-control/demo/build.mjs`（`export` を外して `window.Schultz2013` に載せた `demo/stimulus.js` を作る node スクリプト）を用意し、`index.html` は通常の `<script>` で読み込む。Cognition.run に貼るときも同じ形で使える。
- 目的は、利用者が**実験手続きを確かめられること**。改訂案（05）の実験 1A〜1D の試行の流れを、短く体験できるようにする。各実験の数試行、最初の画面で実験を選べる形でよい。
- シーン画像はまだないので、仮の画像（色の違う単純な背景に「落ち葉シーン（仮）」などの文字）を使う。著作権のある画像を取ってこない。
- 試行の流れ、時間、教示文は、改訂案と判定待ちの提案のうち新しい方に合わせる。どの版に合わせたかを `perception-control/demo/README.md` に書く。
- 作ったら、Playwright（`require('playwright')`、chromium）で開いて、エラーがないことと、各実験の最初の試行まで進めることを確かめる。スクリーンショットは、利用者が見る価値のあるものだけを `perception-control/demo/screenshots/` に置く（数枚まで）。動画は作らない。
- デモ作業の例：D-01 骨組みと実験選択画面、D-02 1A の判断試行、D-03 1C の再現課題、D-04 1B・1D、D-05 最終提案版に合わせた更新と確認。

## 最終提案版
- `projects/research-plan-revision/FINAL_PROPOSAL.md` を作る。新しい検索はしない。
- 構成：
  1. 原本（`source/01_研究計画書.md`）からの主な変更の一覧。変更ごとに、根拠の提案番号（P-xxx）と状態（判定待ち／反映済み／要判断）を付ける。
  2. 改訂後の実験計画（第3章に相当する部分）の全文。判定待ちの提案は採用したものとして書き、該当箇所に `<!-- P-xxx 判定待ち -->` を付ける。
  3. 改訂案（05）の5節の未回答の問いと、`STATUS.md` の利用者への質問のまとめ。
  4. デモの開き方（`perception-control/demo/index.html`）と、デモで確かめられること・確かめられないこと。
- 監査：`auditor` に `CHARTER.md`、`git diff`、引用一覧（FINAL_PROPOSAL.md に出てくる文献）を渡す。

## 監査
3・4・最終提案版を行った場合は、`auditor` サブエージェントに `CHARTER.md`、`git diff` の結果、引用一覧だけを渡して監査させてください。デモ作業では、引用一覧の代わりに「デモが改訂案のどの手続きを再現しているか」の一覧を渡し、手続きが改訂案と合っているかを確かめさせます。差し戻しは1回までです。

## 作業量の上限（この回の合計）
- Web検索と取得：合わせて約20回まで
- 新しい提案：最大2件

## 終わり方
`STATUS.md` と `LOG.md` を更新し、`ISSUES.md` の状態を更新してください。`bash scripts/guard.sh` が成功したら `main` にコミットして push してください。コミットメッセージは `research-plan: YYYY-MM-DD HH:MM 実行` とします。push が失敗した場合は、原因を `LOG.md` に書き、`git pull --rebase origin main` をしてから再試行は1回までにしてください。
