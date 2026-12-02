// demo/experiment.js — 実験1（1A〜1D）の手続きを確かめるためのデモ
//   （D-02：1A の判断試行、D-03：1C の再現課題、D-04：1B の提示時間の混在、1D のシーンが後の試行、
//    D-05：判定待ちの提案 P-002・P-007・P-008 の反映、シーンの目印の文字を参加者に見せない形にする）
//
// 合わせた版（D-05、2026-12-03）: 改訂案 perception-control/docs/05_改訂案_実験計画のオンライン化.md（2026-11-23）
//   ＋ projects/research-plan-revision/PROPOSALS.md の判定待ちの提案 P-001〜P-008（2026-12-03 時点。どれも判定は「未」）。
//   最終提案版はまだないので、「05 と判定待ちの提案のうち新しい方」に合わせた。提案ごとの扱いは README.md の「合わせた版」。
//   - P-002 の2（両端の b の判断試行で除外を判定する）：1A・1B・1D の判断に両端の b（0 と 1）の試行を1つずつ加えた。
//   - P-007 の2・3・4（調整の上限 20 秒、時間切れの時点の b を記録、両端の b の再現）：1C の再現に反映した。
//   - P-008 の1（比較による測定、恒常法の2択）：別のモード「1C′」として加えた。尋ね方は (i)（語で尋ねる）にした。
//   - P-001・P-003〜P-006 は 1試行の流れ・時間・教示・試行の種類を変えないので、05 のまま（P-005・P-006 は終了画面の注記だけ）。
//   05 に書かれていない細部（応答の4キーなど）は 01_研究計画書.md 3.2節の「現行の内容」に従う。
//   どこにも書かれていない値は DEMO_ASSUMPTION と印を付けた（README.md の表を参照）。
// 前提: jsPsych 8 と demo/stimulus.js（window.Schultz2013）が先に読み込まれていること。
// ES module は使わない（file:// と Cognition.run の両方で動かすため）。

(function () {
'use strict';

const S = window.Schultz2013;
const { ParameterType } = window.jsPsychModule;

// ---- 設定 -------------------------------------------------------------------
const CONFIG = {
  // 05 §2「時間の見積もりの前提」の判断試行（シーンが先、3.3 秒）
  fixationMs: 300,          // 固視 0.3
  sceneOnlyMs: 1000,        // シーン 1.0
  dotSec: 3.3,              // 点 3.3（schultz2013.js の PAPER.durationSec と同じ）
  dotShortSec: 1.5,         // 05 §2「判断（シーンが先、1.5 秒）」・§3.2 の 1B「2提示時間」
  // 05 §2「判断（シーンが後、3.3 秒）」：固視 0.3 + 中立背景で点 3.3 + 空白 0.5 + シーン 1.0 + 空白 0.3 + 応答 1.2 + 試行間隔 0.3
  postDotBlankMs: 500,      // 点の後の空白 0.5（シーンが後の試行）
  postSceneMs: 1000,        // 点の後に見せるシーン 1.0
  // 05 §2 の応答時間の見積もり（終了画面で実測と比べる）
  respAssumedSec: 1.2,
  blankMs: 300,             // 空白 0.3
  itiMs: 300,               // 試行間隔 0.3
  // 05 §2 の「シーンのみ」の行：固視 0.3 + シーン 1.0 + シーンのまま 2.0 + 応答 0.7
  sceneHoldMs: 2000,        // シーンのまま 2.0
  fps: 60,                  // schultz2013.js の PAPER.fps。軌道のサンプリング間隔
  // DEMO_ASSUMPTION(px-per-deg): 視距離の推定（virtual chinrest、05 §3.2）はまだない。
  //   仮に 35 px/deg とする（幅 53 cm・1920 px の画面を視距離約 55 cm で見た場合に相当する概算）。
  pxPerDeg: 35,
  // DEMO_ASSUMPTION(canvas): 描画領域は 18° × 13.5°。軌道は約 6〜8° 四方（stimulus/README.md）。
  canvasDeg: [18, 13.5],
  dotSizeDeg: S.PAPER.dotSizeDeg,   // 0.2°（原典の値。05 では予備Cで決める）
  // DEMO_ASSUMPTION(b-levels): b の水準は予備A1の PSE の付近に置く（05 §3.1）。まだ値がないので、
  //   1A の「7 b」を 0〜1 の等間隔に仮置きする。
  bLevels: [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1],
  // DEMO_ASSUMPTION(1A-demo-subset): 05 の 1A は 判断 2シーン × 7 b × 4回 = 56 ＋ シーンのみ 2シーン × 3回 = 6。
  //   デモでは 判断 2シーン × 3 b（下の添字の b）× 1回 = 6 ＋ シーンのみ 2シーン × 1回 = 2 の計8試行にする。
  demo1A_bIndex: [1, 3, 5],         // b = 1/6, 3/6, 5/6
  demo1A_sceneOnlyPerScene: 1,
  // DEMO_ASSUMPTION(1C-b): 05 の 1C は「再現：境界付近の2 b」「判断：3 b」とだけ書く。予備A1の PSE がまだないので、
  //   原典の PSE（b の範囲の約45%）を挟む水準を、上の7水準から仮に選ぶ。
  demo1C_reproBIndex: [2, 3],       // b = 2/6, 3/6
  demo1C_judgeBIndex: [2, 3, 4],    // b = 2/6, 3/6, 4/6
  // DEMO_ASSUMPTION(1C-demo-subset): 05 の 1C は 再現 2シーン × 2 b × 6回 = 24 ＋ 判断 2シーン × 3 b × 3回 = 18。
  //   デモでは 再現 2シーン × 2 b × 1回 = 4 ＋ 判断 2シーン × 1回 = 2（b は上の3 b から重ならないように無作為）の計6試行。
  demo1C_judgePerScene: 1,
  // DEMO_ASSUMPTION(1B-b, 1B-demo-subset): 05 の 1B は 判断 2シーン × 2提示時間 × 5 b × 4回 = 80。予備A1 の PSE がまだないので、
  //   原典の PSE（b の範囲の約45%）を挟む2水準を7水準の格子から選び、2シーン × 2提示時間 × 2 b × 1回 = 8試行にする。
  demo1B_bIndex: [2, 4],            // b = 2/6, 4/6
  // DEMO_ASSUMPTION(1D-b, 1D-demo-subset): 05 の 1D は シーンが後 2シーン × 5 b × 4回 = 40 ＋ シーンが先 2シーン × 5 b × 2回 = 20。
  //   デモでは シーンが後 2シーン × 2 b × 1回 = 4 ＋ シーンが先 2シーン × 1回 = 2（b は下の2 b から重ならないように無作為）。
  //   後:先 = 2:1 は 05 と同じ。
  demo1D_bIndex: [2, 4],            // b = 2/6, 4/6
  // 05 §2「再現（3.3 秒）」の行：調整 約8 秒（見積もり）。終了画面で実測と比べる。
  reproAssumedSec: 8,
  // DEMO_ASSUMPTION(repro-step): 矢印キー1回で b を 0.02 動かす（0〜1 を50段階）。押し続けると続けて変わる。
  reproStep: 0.02,
  // DEMO_ASSUMPTION(repro-keys): ← で b を下げ、→ で b を上げる。Enter で決定。向きは参加者間で入れ替えない。
  reproDecideKey: 'Enter',
  // P-007 の2：調整に1回の上限 20 秒を設ける。残り時間は表示しない。時間切れの時点の b を記録する。
  reproTimeLimitSec: 20,
  // P-007 の1 (a)(b) の基準（P-007 自身が「仮置きの出発点で、研究者が決める」とする値）。終了画面で実測と並べる。
  p007MedianMaxSec: 16,       // 調整時間の中央値 16 秒以下
  p007TimeoutMaxRate: 0.10,   // 時間切れ 10% 以下
  p007SlopeMin: 0.5,          // 「調整した b 〜 実際の b」の傾き 0.5 以上
  // P-002 の2・P-007 の4：両端の b。P-002 は「予備A1で決める、ほぼ全員が同じ答えをする水準」、P-007 は「b が 0 と 1 に近い水準」とする。
  // DEMO_ASSUMPTION(extreme-b): 予備A1 がまだないので、7水準の格子の両端 b = 0・1 を使う。
  extremeBIndex: [0, 6],
  // P-008 の1：比較 2シーン × 境界付近の1 b × 5水準の b_c × 3回。
  // DEMO_ASSUMPTION(1Cp-b): 境界付近の1 b = 3/6、5水準の b_c = 1/6〜5/6（予備A1 の PSE がまだない）。
  //   デモでは 2シーン × b_c 2水準（2/6・4/6、基準の b の下と上）× 1回 = 4 の比較と、判断 2（2シーン × 1回）。
  compStdBIndex: 3,
  compLevelsIndex: [1, 2, 3, 4, 5],
  compDemoBcIndex: [2, 4],
  compRespAssumedSec: 1.2,    // P-008 の「応答 1.2 秒と仮定」
  grayBg: '#808080',
};

// DEMO_ASSUMPTION(keys): 01 3.2節は「4つのキーのどれか一つ」とだけ書く。キーの割り当ては
//   参加者間で入れ替える（01 第5章）。デモでは次の1通りに固定する。
const RESPONSE_KEYS = [
  { key: 'd', alive: false, conf: 'high', label: '生きていない（確信：高い）' },
  { key: 'f', alive: false, conf: 'low',  label: '生きていない（確信：低い）' },
  { key: 'j', alive: true,  conf: 'low',  label: '生きている（確信：低い）' },
  { key: 'k', alive: true,  conf: 'high', label: '生きている（確信：高い）' },
];

// DEMO_ASSUMPTION(recog-keys): 再認テストの応答キー。05 は「再認テスト8問」とだけ書く。
const RECOG_KEYS = [
  { key: 'f', seen: false, label: '出なかった' },
  { key: 'j', seen: true,  label: '出た' },
];

// P-008 (i) の2択（DEMO_ASSUMPTION(1Cp-keys)）。「せわしない」を b が大きい側とみなして記録する。
const COMP_KEYS = [
  { key: 'f', higher: false, label: 'ゆったり' },
  { key: 'j', higher: true,  label: 'せわしない' },
];

// 仮のシーン。外部の画像は使わない。label は利用者が区別するための名前で、終了画面にだけ出す。
// D-05：試行中と再認テストの画像には、既定では文字を描かない（参加者に答えや「ハエ」の語が見えないように）。
//   シーンは色の違いで区別できる。選択画面の「目印の文字を出す（利用者の確認用）」を選んだときだけ、試行中の画像に文字を出す。
//   再認テストの画像には、どの設定でも文字を出さない（DEMO_ASSUMPTION(scene-label)）。
// foil1・foil2 は再認テストの「実験中に出なかった背景」（DEMO_ASSUMPTION(recog-format)）。
const SCENES = {
  leaf:    { label: '落ち葉シーン（仮）', color: '#8c6a3f' },
  fly:     { label: 'ハエシーン（仮）',   color: '#4d6e45' },
  neutral: { label: '中立背景（仮）',     color: '#6b6b6b' },
  foil1:   { label: '未提示の背景1（仮）', color: '#4f6584' },
  foil2:   { label: '未提示の背景2（仮）', color: '#7a5674' },
};

// 05 §3.2 の表。unique は各実験に固有の試行（D-02〜D-05 で作った）。
// 「1C′」は P-008 の代替（再現の代わりに比較による測定を使う 1C）。05 にはない。
const EXPERIMENTS = {
  '1A': { title: '1A PSE の移動',        question: 'シーンは境界（PSE）を b の単位でどれだけ動かすか',
          trials: '判断 56 試行（2シーン × 7 b × 4回、3.3 秒）＋ シーンのみ 6 試行（05）。P-002 では両端の b の判断を数試行加える',
          unique: 'デモでは判断6試行（2シーン × 3 b）、両端の b の判断2試行（P-002）、シーンのみ2試行を無作為な順に続け、最後に背景の再認テスト4問を行う。' },
  '1B': { title: '1B σ との関係',        question: 'PSE の移動は、提示時間が短いほど大きいか（P-005 では副次の問い）',
          trials: '判断 80 試行（2シーン × 2提示時間 × 5 b × 4回）（05）。P-002 では両端の b の判断を数試行加える',
          unique: 'デモでは判断8試行（2シーン × 2提示時間〔3.3 秒・1.5 秒〕× 2 b）と両端の b の判断2試行（3.3 秒、P-002）を無作為な順に混ぜ、最後に背景の再認テスト4問を行う。判定待ちの P-005 は 1B を予備A1 の結果しだいの副次の問いにする案（試行の流れは変えない）。' },
  '1C': { title: '1C 見えの変化',        question: '移動は「どう見えたか」にも現れるか',
          trials: '再現 24 試行 ＋ 判断 18 試行を無作為に混ぜる（05）。P-007 では再現の回数を調整時間の実測で決め、両端の b の再現 2 試行を加える',
          unique: 'デモでは再現4試行（2シーン × 境界付近の2 b）、両端の b の再現2試行（P-007）、判断2試行を無作為な順に混ぜ、判断か再現かは点が消えてから知らせる。再現の調整は1回20秒まで（P-007）。最後に背景の再認テスト4問を行う。' },
  '1C′': { title: '1C′ 見えの変化（P-008 の代替：比較）', question: '再現の代わりに、2択の比較で「見えた b」を測る（P-008。予備A2 の基準に届かなかった場合の代替）',
          trials: '比較 30 試行（2シーン × 境界付近の1 b × 5 b_c × 3回）＋ 判断 18 試行（P-008。05 にはない）',
          unique: 'デモでは比較4試行（2シーン × b_c 2水準）と判断2試行を無作為な順に混ぜ、判断か比較かは点が消えてから知らせる。比較では灰色の背景で別の点が3.3秒動き、「ゆったり／せわしない」の2択で答える（P-008 の尋ね方 (i)）。最後に背景の再認テスト4問を行う。' },
  '1D': { title: '1D 判断の段階の効果',  question: 'シーンを点の後に見せても PSE は動くか',
          trials: 'シーンが後 40 試行 ＋ シーンが先 20 試行を無作為に混ぜる（05）。P-002 では両端の b の判断を数試行加える',
          unique: 'デモではシーンが後4試行（2シーン × 2 b。点は中立背景の上で動き、点の後にシーンが出る）、シーンが先2試行、両端の b の判断2試行（シーンが先、P-002）を無作為な順に混ぜ、最後に背景の再認テスト4問を行う。' },
};

// ---- 描画 -------------------------------------------------------------------
function canvasSize() {
  return [Math.round(CONFIG.canvasDeg[0] * CONFIG.pxPerDeg), Math.round(CONFIG.canvasDeg[1] * CONFIG.pxPerDeg)];
}
// showLabel が true のときだけ、左上に目印の文字を描く（利用者の確認用。既定は描かない）。
function drawBackground(ctx, w, h, bg, showLabel = false) {
  if (bg === 'gray') { ctx.fillStyle = CONFIG.grayBg; ctx.fillRect(0, 0, w, h); return; }
  const sc = SCENES[bg];
  ctx.fillStyle = sc.color;
  ctx.fillRect(0, 0, w, h);
  // 横から見た構図（05 §0-3）の目印として、下側に「地面」の帯を描く。
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, h * 0.85, w, h * 0.15);
  if (showLabel) {
    // 点が動く範囲（中央の約 8° 四方）から離して、左上に小さく置く。
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '16px sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText(sc.label, 10, 8);
  }
}
// 終了画面で使う、シーンの色の見本つきの名前（利用者向け）。
const sceneName = (sc) => `<span style="display:inline-block;width:12px;height:12px;background:${SCENES[sc].color};vertical-align:middle;margin-right:4px;border:1px solid #333;"></span>${SCENES[sc].label}`;
function drawFixation(ctx, w, h) {
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  const r = 10;
  ctx.beginPath();
  ctx.moveTo(w / 2 - r, h / 2); ctx.lineTo(w / 2 + r, h / 2);
  ctx.moveTo(w / 2, h / 2 - r); ctx.lineTo(w / 2, h / 2 + r);
  ctx.stroke();
}
function drawDot(ctx, w, h, x, y) {
  const d = Math.max(2, CONFIG.dotSizeDeg * CONFIG.pxPerDeg);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(w / 2 + x, h / 2 + y, d / 2, 0, 2 * Math.PI);
  ctx.fill();
}

// ---- 試行の表示を1つの canvas と1つの requestAnimationFrame の流れで行うプラグイン -----
// setup() が返す phases: [{ kind: 'fixation'|'scene'|'scene-hold'|'dot'|'blank', ms, bg }]
//   fixation: 灰色の背景に十字。scene / scene-hold: 背景だけ。dot: 背景の上で点が動く。blank: 灰色の背景だけ。
// 点の位置は経過時間から決める（i = floor(経過ms × fps / 1000)）。画面の更新頻度が 60 Hz から
// ずれても、提示の長さと軌道の速さは保たれる（フレームの間引きや重複は起こる）。
class TrialDisplayPlugin {
  constructor(jsPsych) { this.jsPsych = jsPsych; }
  trial(display_element, trial) {
    const [w, h] = canvasSize();
    // 試行の表示中は、描画領域の外も灰色にする（DEMO_ASSUMPTION(surround)）。
    this.prevBg = document.body.style.background;
    document.body.style.background = CONFIG.grayBg;
    const setup = trial.setup();
    // prompt は、1C′ の比較用の点を見せるときに課題名を canvas の上に出すために使う（ほかの試行では空）。
    display_element.innerHTML = `${setup.prompt || ''}<canvas id="demo-canvas" width="${w}" height="${h}" style="display:block;margin:0 auto;"></canvas>`;
    const ctx = display_element.querySelector('#demo-canvas').getContext('2d');
    const phases = setup.phases;
    const traj = setup.trajectory;
    this.info = setup.info;
    const log = [];
    const HALF_FRAME_MS = 500 / CONFIG.fps;
    let pi = 0, phaseStart = null, frames = 0;
    const step = (now) => {
      if (phaseStart === null) { phaseStart = now; frames = 0; }
      let ph = phases[pi];
      let el = now - phaseStart;
      // 段階の切り替えは、残りが半フレーム未満になった最初のフレームで行う（予定より長くなりすぎないように）。
      while (el >= ph.ms - HALF_FRAME_MS) {
        log.push({ kind: ph.kind, planned_ms: ph.ms, measured_ms: Math.round(el), frames });
        pi += 1;
        if (pi >= phases.length) { this.finish(display_element, trial, log); return; }
        phaseStart = now; frames = 0; el = 0; ph = phases[pi];
      }
      drawBackground(ctx, w, h, ph.bg, state.showLabels);
      if (ph.kind === 'fixation') drawFixation(ctx, w, h);
      if (ph.kind === 'dot') {
        const i = Math.min(traj.n - 1, Math.floor(el * CONFIG.fps / 1000));
        drawDot(ctx, w, h, traj.x[i], traj.y[i]);
      }
      frames += 1;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  finish(display_element, trial, log) {
    display_element.innerHTML = '';
    document.body.style.background = this.prevBg;
    this.jsPsych.finishTrial({ phase_log: log, ...this.info });
  }
}
TrialDisplayPlugin.info = {
  name: 'demo-trial-display',
  version: '0.2.0',
  parameters: {
    // () => ({ phases, trajectory, info, prompt? })。phases: [{ kind, ms, bg }]
    setup: { type: ParameterType.FUNCTION, default: undefined },
  },
  data: {
    phase_log: { type: ParameterType.COMPLEX },
  },
};

// ---- 再現課題のプラグイン（1C） ----------------------------------------------------
// 01 3.2節「再現：灰色の背景の上で比較用の点が動き続ける。矢印キーでその b を変え、『さっきの動きと同じ』に
// なったところで決定する。b の初期値は試行ごとに無作為にする」を実装する。
// DEMO_ASSUMPTION(repro-loop): 「動き続ける」の作り方は 01・05 に書かれていない。デモでは次のようにする。
//   - 提示した点と同じ長さ（3.3 秒）の軌道を作って再生し、終わったら新しい乱数の種で次の 3.3 秒を作って続ける
//     （つなぎ目では点が中央付近に戻る）。
//   - b を変えたときは、同じ種・同じフレームの位置から新しい b の軌道に切り替える。点が跳ばないように位置の差を
//     ずらして足す（ずらした軌道が描画領域から出ないように、ずらす量は制限する）。
//   - D-05：P-007 の2に合わせて、調整に1回の上限（CONFIG.reproTimeLimitSec = 20 秒）を設ける。残り時間は表示しない。
//     上限に達したら、その時点の b を調整後の b として記録し（timed_out = true）、次に進む。b の値は画面に出さない。
const clampB = (b) => Math.min(1, Math.max(0, Math.round(b / CONFIG.reproStep) * CONFIG.reproStep));
class ReproductionPlugin {
  constructor(jsPsych) { this.jsPsych = jsPsych; }
  trial(display_element, trial) {
    const [w, h] = canvasSize();
    this.prevBg = document.body.style.background;
    document.body.style.background = CONFIG.grayBg;
    display_element.innerHTML = `<canvas id="repro-canvas" width="${w}" height="${h}" style="display:block;margin:0 auto;"></canvas>
      <div style="color:#000;font-size:18px;margin-top:10px;">${trial.prompt}</div>`;
    const ctx = display_element.querySelector('#repro-canvas').getContext('2d');
    const info = trial.setup();          // { initial_b, ... }
    const margin = 8;
    const gen = (beta, seed) => S.generateTrajectory({ beta, model: 'vector', durationSec: CONFIG.dotSec,
      fps: CONFIG.fps, pxPerDeg: CONFIG.pxPerDeg, seed });
    let b = clampB(info.initial_b);
    let seed = newSeed();
    let traj = gen(b, seed);
    let off = { x: 0, y: 0 };
    let clipStart = null, onset = null, i = 0, clips = 0, presses = 0, done = false;
    const path = [{ t_ms: 0, b }];
    const clampOff = (tr, o) => {
      let mnx = Infinity, mxx = -Infinity, mny = Infinity, mxy = -Infinity;
      for (let k = 0; k < tr.n; k++) {
        mnx = Math.min(mnx, tr.x[k]); mxx = Math.max(mxx, tr.x[k]);
        mny = Math.min(mny, tr.y[k]); mxy = Math.max(mxy, tr.y[k]);
      }
      const lim = (v, lo, hi) => lo > hi ? 0 : Math.min(hi, Math.max(lo, v));
      return { x: lim(o.x, -(w / 2 - margin) - mnx, (w / 2 - margin) - mxx),
               y: lim(o.y, -(h / 2 - margin) - mny, (h / 2 - margin) - mxy) };
    };
    const finish = (timedOut) => {
      if (done) return;
      done = true;
      const rt = performance.now() - onset;
      document.removeEventListener('keydown', onKey);
      display_element.innerHTML = '';
      document.body.style.background = this.prevBg;
      this.jsPsych.finishTrial({ ...info, adjusted_b: b, adjust_rt: rt, key_presses: presses,
                                 clips_shown: clips, b_path: path, timed_out: timedOut,
                                 time_limit_sec: CONFIG.reproTimeLimitSec });
    };
    const onKey = (e) => {
      if (done || onset === null) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const nb = clampB(b + (e.key === 'ArrowRight' ? 1 : -1) * CONFIG.reproStep);
        presses += 1;
        if (nb === b) return;
        const px = traj.x[i] + off.x, py = traj.y[i] + off.y;
        const nt = gen(nb, seed);
        off = clampOff(nt, { x: px - nt.x[i], y: py - nt.y[i] });
        traj = nt; b = nb;
        path.push({ t_ms: Math.round(performance.now() - onset), b });
      } else if (e.key === CONFIG.reproDecideKey) {
        e.preventDefault();
        finish(false);
      }
    };
    document.addEventListener('keydown', onKey);
    const step = (now) => {
      if (done) return;
      if (clipStart === null) { clipStart = now; clips = 1; if (onset === null) onset = now; }
      if (now - onset >= CONFIG.reproTimeLimitSec * 1000) { finish(true); return; }
      i = Math.floor((now - clipStart) * CONFIG.fps / 1000);
      if (i >= traj.n) {
        seed = newSeed(); traj = gen(b, seed); off = { x: 0, y: 0 };
        clipStart = now; clips += 1; i = 0;
      }
      drawBackground(ctx, w, h, 'gray');
      drawDot(ctx, w, h, traj.x[i] + off.x, traj.y[i] + off.y);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}
ReproductionPlugin.info = {
  name: 'demo-reproduction',
  version: '0.2.0',
  parameters: {
    setup: { type: ParameterType.FUNCTION, default: undefined },   // () => ({ initial_b, ...記録する情報 })
    prompt: { type: ParameterType.HTML_STRING, default: '' },
  },
  data: {
    adjusted_b: { type: ParameterType.FLOAT },
    adjust_rt: { type: ParameterType.FLOAT },
    key_presses: { type: ParameterType.INT },
    clips_shown: { type: ParameterType.INT },
    b_path: { type: ParameterType.COMPLEX },
    timed_out: { type: ParameterType.BOOL },
  },
};

// ---- 実験の組み立て -----------------------------------------------------------
const jsPsych = initJsPsych({
  on_finish: () => {},
});
window.demoJsPsych = jsPsych;   // 確認用（Playwright から状態を読むため）

// exp: 選んだ実験。trialList / idx: 1A の試行の並び。recogList / recogIdx: 再認テストの並び。
// showLabels: 試行中のシーン画像に目印の文字を出すか（選択画面のチェック。既定は出さない）。
const state = { exp: null, trialList: [], idx: 0, recogList: [], recogIdx: 0, showLabels: false };

const newSeed = () => (Math.random() * 2 ** 32) >>> 0;   // 種をデータに保存し、あとで同じ軌道を作れるようにする（05 §3.2）

// P-002 の2：両端の b の判断試行（除外の判定用）。b = 0 と b = 1 を1試行ずつ。
// DEMO_ASSUMPTION(extreme-scene): P-002 はどのシーンに出すかを書いていない。デモでは、2つの b に落ち葉・ハエを無作為に1つずつ割り当てる
//   （どちらのシーンにも同じ数だけ出し、シーンと b の組み合わせは参加者ごとに変わる）。
function extremeJudgments(extra) {
  const scenes = jsPsych.randomization.shuffle(['leaf', 'fly']);
  return CONFIG.extremeBIndex.map((bi, k) => ({ trial_type: 'judgment', extreme: true, scene: scenes[k],
    b: CONFIG.bLevels[bi], seed: newSeed(), ...extra }));
}
const randomInitialB = () => clampB(Math.floor(Math.random() * (1 / CONFIG.reproStep + 1)) * CONFIG.reproStep);

// 1A のデモの試行の並び（DEMO_ASSUMPTION(1A-demo-subset)）。判断とシーンのみを無作為な順に混ぜる
// （DEMO_ASSUMPTION(1A-order)：05 は 1A の並べ方を書いていない。01 3.2節は「四種類の試行は無作為に混ぜる」）。
function build1AList() {
  const list = [];
  for (const scene of ['leaf', 'fly']) {
    for (const bi of CONFIG.demo1A_bIndex) {
      list.push({ trial_type: 'judgment', scene, b: CONFIG.bLevels[bi], seed: newSeed() });
    }
    for (let r = 0; r < CONFIG.demo1A_sceneOnlyPerScene; r++) {
      list.push({ trial_type: 'scene-only', scene, b: null, seed: null });
    }
  }
  list.push(...extremeJudgments({}));   // P-002
  return jsPsych.randomization.shuffle(list);
}
// 1C のデモの試行の並び（DEMO_ASSUMPTION(1C-demo-subset)、1C-b）。再現と判断を無作為な順に混ぜる（05 §3.2「無作為に混ぜる」）。
// 再現の初期 b は、試行の開始時ではなく並びを作るときに決めてデータに残す（DEMO_ASSUMPTION(repro-initial)：0〜1 の
// 0.02 刻みから一様に無作為。01 は「試行ごとに無作為」とだけ書く）。
function build1CList() {
  const list = [];
  const judgeB = jsPsych.randomization.sampleWithoutReplacement(CONFIG.demo1C_judgeBIndex, 2 * CONFIG.demo1C_judgePerScene);
  let jb = 0;
  for (const scene of ['leaf', 'fly']) {
    for (const bi of CONFIG.demo1C_reproBIndex) {
      list.push({ trial_type: 'reproduction', scene, b: CONFIG.bLevels[bi], seed: newSeed(), initial_b: randomInitialB() });
    }
    for (let r = 0; r < CONFIG.demo1C_judgePerScene; r++) {
      list.push({ trial_type: 'judgment', scene, b: CONFIG.bLevels[judgeB[jb++]], seed: newSeed() });
    }
  }
  // P-007 の3・4：両端の b の再現（b が 0 と 1 に近い水準、各1試行）。追従しない人の判定に使う。
  // DEMO_ASSUMPTION(extreme-scene)：シーンは 1A の両端の判断と同じく、落ち葉・ハエを無作為に1つずつ割り当てる。
  const exScenes = jsPsych.randomization.shuffle(['leaf', 'fly']);
  CONFIG.extremeBIndex.forEach((bi, k) => list.push({ trial_type: 'reproduction', extreme: true, scene: exScenes[k],
    b: CONFIG.bLevels[bi], seed: newSeed(), initial_b: randomInitialB() }));
  return jsPsych.randomization.shuffle(list);
}
// 1C′ のデモの試行の並び（P-008 の1。DEMO_ASSUMPTION(1Cp-b)）。比較と判断を無作為な順に混ぜる。
// 比較：基準の b = 3/6 をシーンの上で見せ、灰色の背景で b_c（2/6・4/6）の点を見せる。判断の b は 1C と同じ3 b から無作為。
function build1CpList() {
  const list = [];
  const judgeB = jsPsych.randomization.sampleWithoutReplacement(CONFIG.demo1C_judgeBIndex, 2);
  let jb = 0;
  for (const scene of ['leaf', 'fly']) {
    for (const ci of CONFIG.compDemoBcIndex) {
      list.push({ trial_type: 'comparison', scene, b: CONFIG.bLevels[CONFIG.compStdBIndex], seed: newSeed(),
                  b_c: CONFIG.bLevels[ci], seed_c: newSeed() });
    }
    list.push({ trial_type: 'judgment', scene, b: CONFIG.bLevels[judgeB[jb++]], seed: newSeed() });
  }
  return jsPsych.randomization.shuffle(list);
}
// 1B のデモの試行の並び（DEMO_ASSUMPTION(1B-demo-subset)）。提示時間 3.3 秒と 1.5 秒を無作為な順に混ぜる
// （05 §3.2 の 1B は並べ方を書いていない。01 3.2節は提示時間を含む試行を「無作為に混ぜる」。DEMO_ASSUMPTION(1B-order)）。
function build1BList() {
  const list = [];
  for (const scene of ['leaf', 'fly']) {
    for (const dot_sec of [CONFIG.dotSec, CONFIG.dotShortSec]) {
      for (const bi of CONFIG.demo1B_bIndex) {
        list.push({ trial_type: 'judgment', scene_order: 'scene-first', scene, b: CONFIG.bLevels[bi], dot_sec, seed: newSeed() });
      }
    }
  }
  // P-002：両端の b の判断。DEMO_ASSUMPTION(extreme-1B)：提示時間は 3.3 秒にする（P-002 は提示時間を書いていない）。
  list.push(...extremeJudgments({ scene_order: 'scene-first', dot_sec: CONFIG.dotSec }));
  return jsPsych.randomization.shuffle(list);
}
// 1D のデモの試行の並び（DEMO_ASSUMPTION(1D-demo-subset)、1D-b）。シーンが後とシーンが先を無作為な順に混ぜる（05 §3.2「無作為に混ぜる」）。
function build1DList() {
  const list = [];
  const firstB = jsPsych.randomization.sampleWithoutReplacement(CONFIG.demo1D_bIndex, 2);
  let k = 0;
  for (const scene of ['leaf', 'fly']) {
    for (const bi of CONFIG.demo1D_bIndex) {
      list.push({ trial_type: 'judgment', scene_order: 'scene-after', scene, b: CONFIG.bLevels[bi], dot_sec: CONFIG.dotSec, seed: newSeed() });
    }
    list.push({ trial_type: 'judgment', scene_order: 'scene-first', scene, b: CONFIG.bLevels[firstB[k++]], dot_sec: CONFIG.dotSec, seed: newSeed() });
  }
  // P-002：両端の b の判断。DEMO_ASSUMPTION(extreme-1D)：シーンが先の試行にする（P-002 はシーンの順序を書いていない）。
  list.push(...extremeJudgments({ scene_order: 'scene-first', dot_sec: CONFIG.dotSec }));
  return jsPsych.randomization.shuffle(list);
}
const LIST_BUILDERS = { '1A': () => build1AList(), '1B': () => build1BList(), '1C': () => build1CList(),
                        '1C′': () => build1CpList(), '1D': () => build1DList() };

// 再認テスト（DEMO_ASSUMPTION(recog-format)）：05 は「最後の背景の再認テスト（8問）約0.5分」、01 は
// 「どの背景が出たかを尋ねる」とだけ書く。デモでは、出た背景2つと出なかった背景2つを1枚ずつ見せ、
// 「出た／出なかった」を2つのキーで答える4問にする。
function buildRecogList() {
  return jsPsych.randomization.shuffle([
    { scene: 'leaf', shown: true }, { scene: 'fly', shown: true },
    { scene: 'foil1', shown: false }, { scene: 'foil2', shown: false },
  ]);
}

const selectScreen = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => {
    const rows = Object.keys(EXPERIMENTS).map(k => {
      const e = EXPERIMENTS[k];
      return `<tr><td style="padding:4px 10px;font-weight:bold;">${e.title}</td><td style="padding:4px 10px;">${e.question}<br><small>${e.trials}</small></td></tr>`;
    }).join('');
    return `<h2>実験1 デモ（改訂案 05 ＋ 判定待ちの提案 P-001〜P-008 に合わせた版／D-05）</h2>
      <p>確かめたい実験を選んでください。1A では10試行、1B では提示時間の違う10試行、1C では再現と判断の8試行、
      1C′ では比較と判断の6試行、1D ではシーンが後と先の8試行を体験し、どれも最後に背景の再認テストに答えます。
      1C′ は、判定待ちの P-008（再現課題の代わりの比較による測定）の手続きで、改訂案 05 にはありません。</p>
      <table style="margin:0 auto;text-align:left;font-size:15px;">${rows}</table>
      <p style="font-size:14px;margin-top:12px;"><label><input type="checkbox" id="show-labels" ${state.showLabels ? 'checked' : ''}>
        試行中のシーン画像に目印の文字（「落ち葉シーン（仮）」など）を出す（利用者の確認用。参加者には出さない。再認テストの画像には出さない）</label></p>`;
  },
  on_load: () => {
    const cb = document.getElementById('show-labels');
    if (cb) cb.addEventListener('change', () => { state.showLabels = cb.checked; });
  },
  choices: Object.keys(EXPERIMENTS),
  button_html: (choice) => `<button class="jspsych-btn" data-exp="${choice}">${choice}</button>`,
  on_finish: (data) => {
    state.exp = Object.keys(EXPERIMENTS)[data.response];
    data.demo_screen = 'select';
    data.experiment = state.exp;
  },
};

// 教示（短縮版）。「葉」「ハエ」という語は使わない（01 3.2節「教示」、05 §3.2「教示は共通」）。
const keyTable = () => RESPONSE_KEYS.map(k =>
  `<tr><td style="padding:2px 12px;font-size:20px;"><b>${k.key.toUpperCase()}</b></td><td style="padding:2px 12px;text-align:left;">${k.label}</td></tr>`).join('');
// 1C の教示（DEMO_ASSUMPTION(1C-instruction)：01・05 は教示文を書いていない。2つの課題があり、どちらになるかは
// 点が消えてから知らせることを先に伝える）。「葉」「ハエ」という語は使わない。
// D-05：P-007 の調整の上限（20 秒）に合わせ、「時間の制限はありません」を「上限があり、過ぎるとそのときの動きで決まる」に変えた。
//   上限の秒数と残り時間は示さない（P-007「残り時間は表示しない」。上限があること自体を伝えるかは DEMO_ASSUMPTION(repro-limit-instruction)）。
const instructions1C = () => `
      <p>点が消えた後に、次の<b>2つの課題のどちらか</b>が出ます。どちらになるかは、点が消えてから知らせます。</p>
      <p><b>課題「判断」</b>：点が生きているように見えたかどうかと、その答えにどのくらい確信があるかを、次の4つのキーのどれか一つで答えます。</p>
      <table style="margin:0 auto;">${keyTable()}</table>
      <p><b>課題「再現」</b>：灰色の画面で、別の点が動き続けます。左右の矢印キー（← →）でこの点の動き方を変えて、さきほど見た点と同じ動きに見えるようにしてください。キーを押し続けると、続けて変わります。同じに見えたら Enter キーで決めます。決めるまでの時間には上限があり、上限を過ぎると、そのときの動きで決まります。</p>`;
// 1C′ の教示（P-008 の1、尋ね方 (i)。DEMO_ASSUMPTION(1Cp-instruction)：P-008 は教示文を書いていない）。
// 生きているかどうかや「葉」「ハエ」の語は比較では使わない（P-008 の1、01 3.2節）。
const instructions1Cp = () => `
      <p>点が消えた後に、次の<b>2つの課題のどちらか</b>が出ます。どちらになるかは、点が消えてから知らせます。</p>
      <p><b>課題「判断」</b>：点が生きているように見えたかどうかと、その答えにどのくらい確信があるかを、次の4つのキーのどれか一つで答えます。</p>
      <table style="margin:0 auto;">${keyTable()}</table>
      <p><b>課題「比較」</b>：灰色の画面で、別の点がしばらく動きます。その点の動きが、さきほど見た点と比べて<b>ゆったり</b>していたか、<b>せわしない</b>かを、
      <b>F</b>（ゆったり）か <b>J</b>（せわしない）で答えます。</p>`;
// 1D の教示の冒頭（DEMO_ASSUMPTION(1D-instruction)：01・05 は教示文を書いていない。背景が点の後に出る試行があることを
// 先に伝える形にした。伝えない方がよいかは利用者に確認したい）。「葉」「ハエ」という語は使わない。
const instructionsLead1D = () => `<p>画面の中央に十字が出たら、十字を見てください。続いて白い点がしばらく動きます。</p>
      <p>背景の写真は、<b>点より先に出て、その上で点が動く</b>ときと、<b>点が無地の背景の上で動いて消えた後に出る</b>ときがあります。どちらの場合も、背景の写真が消えてから答えます。</p>`;
const instructions = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: () => `<div style="max-width:720px;margin:0 auto;text-align:left;line-height:1.7;">
      <h3 style="text-align:center;">説明（短縮版）</h3>
      ${state.exp === '1D' ? instructionsLead1D() : '<p>画面の中央に十字が出たら、十字を見てください。続いて背景の写真が出て、その上で白い点がしばらく動きます。</p>'}
      ${state.exp === '1B' ? '<p>点が動く時間は、試行によって長いときと短いときがあります。</p>' : ''}
      ${state.exp === '1C' ? instructions1C() : state.exp === '1C′' ? instructions1Cp() : `<p>点が消えたら、<b>点が生きているように見えたかどうか</b>と、その答えにどのくらい確信があるかを、次の4つのキーのどれか一つで答えてください。</p>
      <table style="margin:0 auto;">${keyTable()}</table>`}
      ${state.exp === '1A' ? '<p>点が出ないこともあります。そのときも、同じ4つのキーのどれか一つで答えてください。</p>' : ''}
      <p>背景については、最後にどの背景が出たかを尋ねます。</p>
      <p style="color:#555;font-size:14px;">［デモの注記］選んだ実験：${EXPERIMENTS[state.exp].title}。${EXPERIMENTS[state.exp].unique}</p>
      <p style="text-align:center;">スペースキーを押すと、全画面に切り替える画面に進みます。</p></div>`,
  choices: [' '],
  data: { demo_screen: 'instructions' },
  on_finish: () => {
    // 試行の並びと再認テストの並びを、ここで新しく作る（「別の実験を選ぶ」で戻ったときも作り直す）。
    state.trialList = LIST_BUILDERS[state.exp]();
    state.idx = 0;
    state.recogList = buildRecogList();
    state.recogIdx = 0;
  },
};

const fullscreen = {
  type: jsPsychFullscreen,
  fullscreen_mode: true,
  message: '<p>この実験は全画面で行います。下のボタンを押すと全画面に切り替わります。</p>',
  button_label: '全画面に切り替える',
  data: { demo_screen: 'fullscreen' },
};

let current = null;
const displayTrial = {
  type: TrialDisplayPlugin,
  // setup は試行の開始時にプラグインが1回だけ呼ぶ。条件、軌道、段階をまとめて決める。
  setup: () => {
    const t = state.trialList[state.idx];
    current = { scene_order: 'scene-first', ...t, trial_no: state.idx + 1,
                dot_sec: t.trial_type === 'scene-only' ? null : (t.dot_sec || CONFIG.dotSec), experiment: state.exp };
    let phases, trajectory = null;
    if (current.trial_type === 'scene-only') {
      // 05 §2「シーンのみ」：固視 0.3 + シーン 1.0 + シーンのまま 2.0 → 応答（空白は入れない）。
      phases = [
        { kind: 'fixation', ms: CONFIG.fixationMs, bg: 'gray' },
        { kind: 'scene', ms: CONFIG.sceneOnlyMs, bg: current.scene },
        { kind: 'scene-hold', ms: CONFIG.sceneHoldMs, bg: current.scene },
      ];
    } else if (current.scene_order === 'scene-after') {
      // 05 §2「判断（シーンが後、3.3 秒）」：固視 0.3 + 中立背景で点 3.3 + 空白 0.5 + シーン 1.0 + 空白 0.3 → 応答（1D）。
      // 01 3.2節「点は中立背景の上で動く。点が消えて 500 ms 空けてから、シーンを1秒見せる」。
      phases = [
        { kind: 'fixation', ms: CONFIG.fixationMs, bg: 'gray' },
        { kind: 'dot', ms: current.dot_sec * 1000, bg: 'neutral' },
        { kind: 'blank', ms: CONFIG.postDotBlankMs, bg: 'gray' },
        { kind: 'scene', ms: CONFIG.postSceneMs, bg: current.scene },
        { kind: 'blank', ms: CONFIG.blankMs, bg: 'gray' },
      ];
    } else {
      // 05 §2「判断（シーンが先、3.3 秒）」：固視 0.3 + シーン 1.0 + 点 3.3 + 空白 0.3 → 応答。
      // 05 §2「再現（3.3 秒）」も点が消えるまでは同じ（固視 0.3 + シーン 1.0 + 点 3.3 + 空白 0.3 → 調整）。
      // 1C では、この時点ではまだ課題を知らせない（課題の事後指定、05 §3.2・01 3.2節）。
      // 05 §2「判断（シーンが先、1.5 秒）」は点を 1.5 秒にしたもの（1B）。
      // P-008 の1「比較」も点が消えるまでは同じ（固視 0.3 → シーン 1.0 → 点 3.3 → 空白 0.3 → 課題の指定）。
      phases = [
        { kind: 'fixation', ms: CONFIG.fixationMs, bg: 'gray' },
        { kind: 'scene', ms: CONFIG.sceneOnlyMs, bg: current.scene },
        { kind: 'dot', ms: current.dot_sec * 1000, bg: current.scene },
        { kind: 'blank', ms: CONFIG.blankMs, bg: 'gray' },
      ];
    }
    if (current.trial_type !== 'scene-only') {
      // 軌道は提示時間ぶんだけ作る（1.5 秒なら 90 フレーム）。刺激のコードは変えず、durationSec を渡すだけ。
      trajectory = S.generateTrajectory({
        beta: current.b, model: 'vector', durationSec: current.dot_sec, fps: CONFIG.fps,
        pxPerDeg: CONFIG.pxPerDeg, seed: current.seed,
      });
      // 表示中に重なった風の回数（確認用。P-006 の論点。generateTrajectory が返す値をそのまま記録する）。
      current.visible_bursts = trajectory.visibleBursts;
    }
    return { phases, trajectory, info: { ...current, demo_screen: 'trial-display' } };
  },
};

// 応答。シーンのみの試行でも、判断試行と同じ問いと同じ4キーにする
// （DEMO_ASSUMPTION(scene-only-question)：05 は何を尋ねるかを書いていない。01 は「推測で答えてもらう」）。
// 1C では、応答画面の最上部に課題名を出して、ここで初めて課題を知らせる（DEMO_ASSUMPTION(task-cue)：01 は
// 「灰色の画面 300 ms → 課題の指定 → 応答」、05 §2 の内訳には課題の指定の時間がない。デモでは独立した画面を
// 置かず、応答画面・再現画面そのものに課題名を出す）。
const cueHtml = (name) => (state.exp === '1C' || state.exp === '1C′') ? `<p style="font-size:24px;font-weight:bold;">課題：${name}</p>` : '';
const response = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: () => `${cueHtml('判断')}<p style="font-size:20px;">点は生きているように見えましたか。</p><table style="margin:0 auto;">${keyTable()}</table>`,
  choices: RESPONSE_KEYS.map(k => k.key),
  data: { demo_screen: 'response' },
  on_finish: (data) => {
    const k = RESPONSE_KEYS.find(r => r.key === data.response);
    data.alive = k ? k.alive : null;
    data.confidence = k ? k.conf : null;
    Object.assign(data, { trial_type: current.trial_type, trial_no: current.trial_no, scene: current.scene,
                          b: current.b, seed: current.seed, experiment: state.exp, scene_order: current.scene_order,
                          dot_sec: current.dot_sec, visible_bursts: current.visible_bursts === undefined ? null : current.visible_bursts,
                          extreme: !!current.extreme });
  },
};

const responseNode = { timeline: [response],
  conditional_function: () => current.trial_type !== 'reproduction' && current.trial_type !== 'comparison' };

// 比較（1C′、P-008 の1）。空白 0.3 秒の後、灰色の背景で比較用の点（b_c）を 3.3 秒見せ、続けて2択で答える。
// 課題の指定は、比較用の点の上に「課題：比較」と出して知らせる（DEMO_ASSUMPTION(task-cue) と同じく独立の画面は置かない。
// P-008 の「指定を応答画面の上に出せば足さずに済む」に当たる。比較では点を見る前に課題が分かる必要があるので、点の画面に出す）。
const comparisonDisplay = {
  type: TrialDisplayPlugin,
  setup: () => {
    const trajectory = S.generateTrajectory({ beta: current.b_c, model: 'vector', durationSec: CONFIG.dotSec,
      fps: CONFIG.fps, pxPerDeg: CONFIG.pxPerDeg, seed: current.seed_c });
    return {
      prompt: `${cueHtml('比較')}<p style="font-size:16px;margin:0 0 6px;">この点の動きを、さきほどの点と比べてください。</p>`,
      phases: [{ kind: 'dot', ms: CONFIG.dotSec * 1000, bg: 'gray' }],
      trajectory,
      info: { demo_screen: 'comparison-display', experiment: state.exp, trial_no: current.trial_no,
              b_c: current.b_c, seed_c: current.seed_c, visible_bursts_c: trajectory.visibleBursts },
    };
  },
};
const comparisonResponse = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: () => `${cueHtml('比較')}<p style="font-size:20px;">いまの点の動きは、さきほどの点と比べて、どちらでしたか。</p>
    <p style="font-size:20px;">${COMP_KEYS.map(k => `<b>${k.key.toUpperCase()}</b>：${k.label}`).join('　　')}</p>`,
  choices: COMP_KEYS.map(k => k.key),
  data: { demo_screen: 'comparison' },
  on_finish: (data) => {
    const k = COMP_KEYS.find(r => r.key === data.response);
    Object.assign(data, { trial_type: 'comparison', trial_no: current.trial_no, scene: current.scene, b: current.b,
                          seed: current.seed, b_c: current.b_c, seed_c: current.seed_c, experiment: state.exp,
                          answered_higher: k ? k.higher : null, answer_label: k ? k.label : null });
  },
};
const comparisonNode = { timeline: [comparisonDisplay, comparisonResponse],
  conditional_function: () => current.trial_type === 'comparison' };

// 再現（1C）。生きているかどうかは尋ねない（01 3.2節・第5章）。
const reproduction = {
  type: ReproductionPlugin,
  prompt: () => `${cueHtml('再現')}<p>さきほど見た点と同じ動きになるように、← → キーでこの点の動き方を変えてください。同じに見えたら Enter キーで決めます。</p>`,
  setup: () => ({ initial_b: current.initial_b, trial_type: current.trial_type, trial_no: current.trial_no,
                  scene: current.scene, b: current.b, seed: current.seed, experiment: state.exp, extreme: !!current.extreme,
                  demo_screen: 'reproduction' }),
};
const reproductionNode = { timeline: [reproduction], conditional_function: () => current.trial_type === 'reproduction' };

// 試行間隔 0.3 秒。シーンのみの試行の後にも同じ間隔を入れる（DEMO_ASSUMPTION(scene-only-iti)：
// 05 §2 の「シーンのみ」の内訳には試行間隔がない）。
const iti = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: `<div style="width:100vw;height:100vh;background:${CONFIG.grayBg};position:fixed;left:0;top:0;"></div>`,
  choices: 'NO_KEYS',
  trial_duration: CONFIG.itiMs,
  data: { demo_screen: 'iti' },
};

// 1A：10試行（判断6・両端2・シーンのみ2）。1B：10試行（3.3 秒・1.5 秒の8＋両端2）。1C：8試行（再現4・両端の再現2・判断2）。
// 1C′：6試行（比較4・判断2）。1D：8試行（シーンが後4・先2・両端2）。
const trialsBlockList = {
  timeline: [displayTrial, responseNode, reproductionNode, comparisonNode, iti],
  loop_function: () => { state.idx += 1; return state.idx < state.trialList.length; },
};

// ---- 背景の再認テスト（1A〜1D で共通。DEMO_ASSUMPTION(recog-format)） -------------------
// 1D では中立背景も出るが、問うのは 1A〜1C と同じ4問（落ち葉・ハエ・未提示2）にした（DEMO_ASSUMPTION(1D-recog)）。
const recogIntro = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: `<div style="max-width:720px;margin:0 auto;text-align:left;line-height:1.7;">
      <h3 style="text-align:center;">背景についての質問</h3>
      <p>これから背景を1枚ずつ見せます。それぞれの背景が、さきほどの課題の中で出たかどうかを答えてください。</p>
      <table style="margin:0 auto;">${RECOG_KEYS.map(k => `<tr><td style="padding:2px 12px;font-size:20px;"><b>${k.key.toUpperCase()}</b></td><td style="padding:2px 12px;">${k.label}</td></tr>`).join('')}</table>
      <p style="text-align:center;">スペースキーを押すと始まります。</p></div>`,
  choices: [' '],
  data: { demo_screen: 'recog-intro' },
};
const recogTrial = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: () => {
    const [w, h] = canvasSize();
    return `<canvas id="recog-canvas" width="${w}" height="${h}" style="display:block;margin:0 auto;"></canvas>
      <p style="font-size:18px;">この背景は、さきほどの課題の中で出ましたか。　${RECOG_KEYS.map(k => `<b>${k.key.toUpperCase()}</b>：${k.label}`).join('　')}</p>`;
  },
  on_load: () => {
    const cv = document.getElementById('recog-canvas');
    // 再認テストの画像には目印の文字を出さない（D-05。答えと「ハエ」の語が見えないように）。
    drawBackground(cv.getContext('2d'), cv.width, cv.height, state.recogList[state.recogIdx].scene, false);
  },
  choices: RECOG_KEYS.map(k => k.key),
  data: { demo_screen: 'recog' },
  on_finish: (data) => {
    const item = state.recogList[state.recogIdx];
    const k = RECOG_KEYS.find(r => r.key === data.response);
    Object.assign(data, { recog_no: state.recogIdx + 1, scene: item.scene, shown: item.shown,
                          answered_seen: k ? k.seen : null, correct: k ? k.seen === item.shown : null,
                          experiment: state.exp });
  },
};
const recogBlock = {
  timeline: [recogIntro, {
    timeline: [recogTrial],
    loop_function: () => { state.recogIdx += 1; return state.recogIdx < state.recogList.length; },
  }],
};

// ---- 終了画面（利用者向け。シーンの名前と色の見本を出す） -------------------------------
const fmtResp = (r) => r.alive === null || r.alive === undefined ? '-'
  : `${r.alive ? '生きている' : '生きていない'}（${r.confidence === 'high' ? '高い' : r.confidence === 'low' ? '低い' : '-'}）`;
const phaseText = (pl) => (pl || []).map(p => `${p.kind} ${p.measured_ms}`).join(' / ');
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const median = (a) => {
  if (!a.length) return NaN;
  const v = [...a].sort((x, y) => x - y), m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};
const f1 = (v) => (v === null || v === undefined || isNaN(v)) ? '-' : v.toFixed(1);
const f3 = (v) => (v === null || v === undefined || isNaN(v)) ? '-' : v.toFixed(3);
const sgn = (v) => (v === null || v === undefined || isNaN(v)) ? '-' : (v >= 0 ? '+' : '') + v.toFixed(3);
// 固視・シーン・点・空白・試行間隔の合計（秒）。05 §2 の値のまま。
const fixedOf = (ds) => (CONFIG.fixationMs + CONFIG.sceneOnlyMs + ds * 1000 + CONFIG.blankMs + CONFIG.itiMs) / 1000;
const typeLabel = (r) => r.trial_type === 'scene-only' ? 'シーンのみ' : r.extreme ? '判断（両端の b）' : '判断';

const recogTable = (exp) => {
  const rec = jsPsych.data.get().filter({ demo_screen: 'recog', experiment: exp }).last(state.recogList.length).values();
  const recRows = rec.map(r => `<tr><td>${r.recog_no}</td><td>${sceneName(r.scene)}</td><td>${r.shown ? '出た' : '出なかった'}</td>
      <td>${r.answered_seen ? '出た' : '出なかった'}</td><td>${r.correct ? '正' : '誤'}</td></tr>`).join('');
  return `<p style="font-size:13px;margin-top:10px;">背景の再認テスト（画像には目印の文字を出していない。名前と色の見本は利用者向けの表示）</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>背景</th><th>実際</th><th>応答</th><th>正誤</th></tr>${recRows}</table>`;
};
// 判断の応答と、その試行の表示の記録を対にする（1A・1B・1D は全試行に判断の応答がある）。
const judgeRows = (exp) => {
  const n = state.trialList.length;
  const resp = jsPsych.data.get().filter({ demo_screen: 'response', experiment: exp }).last(n).values();
  const disp = jsPsych.data.get().filter({ demo_screen: 'trial-display', experiment: exp }).last(n).values();
  return resp.map((r, i) => ({ r, d: disp[i] || {} }));
};
// 「生きている」と答えた数 / 試行数
const aliveCell = (items) => items.length ? `${items.filter(x => x.r.alive).length} / ${items.length}` : '-';
// P-002 の2：両端の b の判断の結果。
const extremeBox = (items) => {
  const ex = items.filter(x => x.r.extreme);
  if (!ex.length) return '';
  const ok = ex.filter(x => x.r.alive === (x.r.b >= 0.5)).length;
  return `<div style="font-size:15px;background:#eaf7ea;padding:8px;margin-top:6px;">
    <b>両端の b の判断（判定待ちの P-002 の2：除外の判定用）</b>：
    ${ex.map(x => `b = ${x.r.b.toFixed(0)}（${sceneName(x.r.scene)}）→ ${fmtResp(x.r)}`).join('、')}。<br>
    「ほぼ全員が同じ答えをする」と仮定した答え（b = 0 は生きていない、b = 1 は生きている）と一致したのは <b>${ok} / ${ex.length}</b>。
    本番では、数試行の正答率で「関数が当てはまらない人」の除外を判定する（試行の数と下限は予備A1 で決める。P-002）。
    デモの b = 0・1 とシーンの割り当ては仮置き（README の extreme-b、extreme-scene）。シーンごとの集計には入れていない。</div>`;
};

function endScreen1A() {
  const items = judgeRows('1A');
  const rows = items.map(({ r, d }) => `<tr><td>${r.trial_no}</td><td>${typeLabel(r)}</td>
      <td>${sceneName(r.scene)}</td><td>${r.b === null ? '-' : r.b.toFixed(3)}</td><td>${fmtResp(r)}</td>
      <td>${Math.round(r.rt)}</td><td style="font-size:11px;">${phaseText(d.phase_log)}</td></tr>`).join('');
  return `<div style="max-width:900px;margin:0 auto;text-align:left;">
    <h3>1A PSE の移動：デモの${items.length}試行と再認テストが終わりました</h3>
    ${extremeBox(items)}
    <p style="font-size:14px;background:#fff4d6;padding:6px;">［仮置き］「シーンのみ」の試行で何を尋ねるかは、改訂案 05 に書かれていない。
      デモでは判断試行と同じ問い（「点は生きているように見えましたか」）と同じ4キーにし、教示で「点が出ないこともある。そのときも同じキーで答える」と伝えた
      （01 の「推測で答えてもらう」に沿う仮置き）。再認テストの形式（4問、出た／出なかった の2択、未提示の背景2枚）も仮置きで、05 では8問。</p>
    <p style="font-size:13px;">本番の 1A は 判断56試行（2シーン × 7 b × 4回）＋ シーンのみ6試行（2シーン × 3回）＋ 再認8問（05）に、P-002 の両端の b の判断を数試行加える。
      判定待ちの P-001 は、予備実験の1試行の長さしだいで繰り返しを5回にするか b を5水準にする案。デモは 判断6 ＋ 両端2 ＋ シーンのみ2 ＋ 再認4。</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>種類</th><th>シーン</th><th>b</th><th>応答（確信）</th><th>応答時間 ms</th><th>各段階の実測 ms</th></tr>${rows}</table>
    ${recogTable('1A')}</div>`;
}

// 1C の終了画面：P-007 の基準（調整時間の中央値・時間切れの割合・追従の傾き）と実測値、P-007 の3の表で決まる再現の回数。
function endScreen1C() {
  const n = state.trialList.length;
  const res = jsPsych.data.get().filterCustom(d => d.experiment === '1C' &&
    (d.demo_screen === 'response' || d.demo_screen === 'reproduction')).last(n).values();
  const disp = jsPsych.data.get().filter({ demo_screen: 'trial-display', experiment: '1C' }).last(n).values();
  const rows = res.map((r, i) => {
    const isR = r.demo_screen === 'reproduction';
    return `<tr><td>${r.trial_no}</td><td>${isR ? (r.extreme ? '再現（両端の b）' : '再現') : '判断'}</td><td>${sceneName(r.scene)}</td><td>${f3(r.b)}</td>
      <td>${isR ? '-' : fmtResp(r)}</td><td>${isR ? f3(r.initial_b) : '-'}</td><td>${isR ? f3(r.adjusted_b) : '-'}</td>
      <td>${isR ? sgn(r.adjusted_b - r.b) : '-'}</td><td>${isR ? f1(r.adjust_rt / 1000) : f1(r.rt / 1000)}</td>
      <td>${isR ? (r.timed_out ? '時間切れ' : '-') : '-'}</td>
      <td>${isR ? r.key_presses : '-'}</td><td style="font-size:11px;">${phaseText(disp[i] && disp[i].phase_log)}</td></tr>`;
  }).join('');
  const rep = res.filter(r => r.demo_screen === 'reproduction');
  const repMain = rep.filter(r => !r.extreme), repEx = rep.filter(r => r.extreme);
  const jud = res.filter(r => r.demo_screen === 'response');
  const adjSec = rep.map(r => r.adjust_rt / 1000);
  const T = median(adjSec), maxAdj = adjSec.length ? Math.max(...adjSec) : NaN;
  const nTo = rep.filter(r => r.timed_out).length, toRate = rep.length ? nTo / rep.length : NaN;
  // 「調整した b 〜 実際の b」の傾き（最小二乗。デモの数試行なので参考にしかならない）。
  const xs = rep.map(r => r.b), ys = rep.map(r => r.adjusted_b), mx = mean(xs), my = mean(ys);
  const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  const slope = sxx > 0 ? xs.reduce((a, x, k) => a + (x - mx) * (ys[k] - my), 0) / sxx : NaN;
  const exLo = repEx.find(r => r.b < 0.5), exHi = repEx.find(r => r.b >= 0.5);
  const exDiff = exLo && exHi ? exHi.adjusted_b - exLo.adjusted_b : NaN;
  const mJud = mean(jud.map(r => r.rt / 1000));
  const fixed = fixedOf(CONFIG.dotSec);   // 5.2 秒（P-007 の3「1試行は 5.2 + T 秒」）
  const judT = isNaN(mJud) ? CONFIG.respAssumedSec : mJud;
  // P-007 の3の表。DEMO_ASSUMPTION(p007-rows)：P-007 は T ≦ 8、約12、約16 の3点を書く。デモでは 8 < T ≦ 12 を4回、12 < T ≦ 16 を3回に当てる。
  let plan;
  if (isNaN(T)) plan = null;
  else if (T <= 8) plan = { reps: 6, nRepro: 24, note: '05 どおり 2シーン × 2 b × 6回 = 24（両端の b の再現は P-007 の表のこの行には書かれていない）' };
  else if (T <= 12) plan = { reps: 4, nRepro: 18, note: '2シーン × 2 b × 4回 = 16 ＋ 両端の b の再現 2 = 18' };
  else if (T <= 16) plan = { reps: 3, nRepro: 14, note: '2シーン × 2 b × 3回 = 12 ＋ 両端の b の再現 2 = 14' };
  else plan = { reps: null, nRepro: null, note: '1セル3回を下回る。05 の案どおり 1C を二つ（1C-1・1C-2）に分けるか、P-008 の代替（デモの 1C′）を使う' };
  const estP007 = plan && plan.nRepro ? plan.nRepro * (fixed + T) + 18 * (fixed + judT) : NaN;
  const est05 = 24 * (fixed + CONFIG.reproAssumedSec) + 18 * (fixed + CONFIG.respAssumedSec);
  const diffBy = (sc) => mean(repMain.filter(r => r.scene === sc).map(r => r.adjusted_b - r.b));
  const mark = (ok) => isNaN(ok) || ok === null ? '-' : ok ? '基準内' : '<b style="color:#b00;">基準外</b>';
  return `<div style="max-width:980px;margin:0 auto;text-align:left;">
    <h3>1C 見えの変化：デモの${res.length}試行と再認テストが終わりました</h3>
    <div style="font-size:15px;background:#e8f1ff;padding:8px;">
      <b>判定待ちの P-007 の基準と、このデモでの実測</b>（基準の数値は P-007 自身が「仮置きの出発点で、研究者が決める」とする値。デモは数試行なので目安にしかならない）
      <table style="font-size:13px;border-collapse:collapse;margin-top:4px;" border="1" cellpadding="3">
        <tr><th>項目</th><th>P-007 の基準</th><th>このデモの実測</th><th></th></tr>
        <tr><td>(a) 調整時間の中央値 T（比較用の点が出てから決定まで）</td><td>${CONFIG.p007MedianMaxSec} 秒以下（05 の見積もりは約${CONFIG.reproAssumedSec} 秒）</td>
          <td>${f1(T)} 秒（最大 ${f1(maxAdj)} 秒、${rep.length} 試行）</td><td>${mark(isNaN(T) ? NaN : T <= CONFIG.p007MedianMaxSec)}</td></tr>
        <tr><td>(a) 時間切れ（上限 ${CONFIG.reproTimeLimitSec} 秒）の割合</td><td>${Math.round(CONFIG.p007TimeoutMaxRate * 100)}% 以下</td>
          <td>${nTo} / ${rep.length}（${isNaN(toRate) ? '-' : Math.round(toRate * 100)}%）</td><td>${mark(isNaN(toRate) ? NaN : toRate <= CONFIG.p007TimeoutMaxRate)}</td></tr>
        <tr><td>(b) 「調整した b 〜 実際の b」の傾き（再現の利得 s）</td><td>${CONFIG.p007SlopeMin} 以上（本番は全体の推定と95%区間、個人の傾きが正の人 80% 以上）</td>
          <td>${f3(slope)}（この ${rep.length} 試行だけの最小二乗。参考）</td><td>${mark(isNaN(slope) ? NaN : slope >= CONFIG.p007SlopeMin)}</td></tr>
        <tr><td>両端の b の再現（P-007 の4、追従の判定用）</td><td>差の下限は予備A2 で決める</td>
          <td>b = 0 → ${exLo ? f3(exLo.adjusted_b) : '-'}、b = 1 → ${exHi ? f3(exHi.adjusted_b) : '-'}、差 ${sgn(exDiff)}</td><td>-</td></tr>
      </table>
      P-007 の3の表に T = ${f1(T)} 秒を当てると：<b>${plan ? plan.note : '-'}</b>。
      判断18試行（応答 ${f1(judT)} 秒）と合わせた 1C の本試行は <b>約${isNaN(estP007) ? '-' : (estP007 / 60).toFixed(1)} 分</b>
      （05 の見積もり 約${(est05 / 60).toFixed(1)} 分。1試行は 5.2 + T 秒。推定）。<br>
      調整後の b − 提示した b（両端を除く再現試行の平均）：${sceneName('leaf')} ${sgn(diffBy('leaf'))}、${sceneName('fly')} ${sgn(diffBy('fly'))}
      （試行が少ないので、シーンの効果の目安にはならない）。</div>
    <p style="font-size:14px;background:#fff4d6;padding:6px;">［仮置き］再現の b の水準（2/6・3/6）、両端の b（0・1）とそのシーンの割り当て、判断の b の水準（2/6・3/6・4/6 から2つ）、矢印キー1回の変化量（0.02）、
      ←が b を下げ →が上げる割り当て、初期 b（0〜1 から一様に無作為）、比較用の点を 3.3 秒ごとに新しい軌道でつなぐ作り方、課題名を応答画面に出す知らせ方、
      教示で調整に上限があることを伝えること、P-007 の表の T の区切り方は、01・05・P-007 に値や文がないので仮に決めた（README の表を参照）。
      P-007 の「練習試行では調整の誤差を知らせる」は、デモに練習試行がないので入れていない。</p>
    <p style="font-size:13px;">本番の 1C は 05 では 再現24試行（2シーン × 境界付近の2 b × 6回）＋ 判断18試行 ＋ 再認8問。P-007 では再現の回数を予備A2 の T で決め、両端の b の再現2試行を加える。
      デモは 再現4 ＋ 両端の再現2 ＋ 判断2 ＋ 再認4。</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>課題</th><th>シーン</th><th>提示した b</th><th>判断（確信）</th><th>再現の初期 b</th><th>調整後の b</th><th>差（調整後 − 提示）</th>
        <th>調整・応答時間 s</th><th>時間切れ</th><th>矢印キーの回数</th><th>各段階の実測 ms</th></tr>${rows}</table>
    ${recogTable('1C')}</div>`;
}

// 1C′ の終了画面（P-008）：比較の答え、比較と判断の応答時間、1C′ の本試行の時間の見積もり（P-008 の約6.8分と比較）。
function endScreen1Cp() {
  const exp = '1C′';
  const n = state.trialList.length;
  const res = jsPsych.data.get().filterCustom(d => d.experiment === exp &&
    (d.demo_screen === 'response' || d.demo_screen === 'comparison')).last(n).values();
  const disp = jsPsych.data.get().filter({ demo_screen: 'trial-display', experiment: exp }).last(n).values();
  const comp = res.filter(r => r.demo_screen === 'comparison');
  const jud = res.filter(r => r.demo_screen === 'response');
  const nComp = comp.length;
  const compDisp = jsPsych.data.get().filter({ demo_screen: 'comparison-display', experiment: exp }).last(nComp).values();
  let ci = 0;
  const rows = res.map((r, i) => {
    const isC = r.demo_screen === 'comparison';
    const cd = isC ? compDisp[ci++] : null;
    return `<tr><td>${r.trial_no}</td><td>${isC ? '比較' : '判断'}</td><td>${sceneName(r.scene)}</td><td>${f3(r.b)}</td>
      <td>${isC ? f3(r.b_c) : '-'}</td><td>${isC ? (r.answer_label || '-') : fmtResp(r)}</td><td>${f1(r.rt / 1000)}</td>
      <td style="font-size:11px;">${phaseText(disp[i] && disp[i].phase_log)}${cd ? ' ／ 比較用の点 ' + phaseText(cd.phase_log) : ''}</td></tr>`;
  }).join('');
  const mComp = mean(comp.map(r => r.rt / 1000)), mJud = mean(jud.map(r => r.rt / 1000));
  // P-008 の1：比較 1試行 = 固視 0.3 + シーン 1.0 + 点 3.3 + 空白 0.3 + 比較用の点 3.3 + 応答 1.2 + 試行間隔 0.3 = 約9.7 秒。
  const compFixed = fixedOf(CONFIG.dotSec) + CONFIG.dotSec;   // 8.5 秒
  const estP008 = 30 * (compFixed + CONFIG.compRespAssumedSec) + 18 * (fixedOf(CONFIG.dotSec) + CONFIG.respAssumedSec);
  const estYou = 30 * (compFixed + (isNaN(mComp) ? CONFIG.compRespAssumedSec : mComp)) + 18 * (fixedOf(CONFIG.dotSec) + (isNaN(mJud) ? CONFIG.respAssumedSec : mJud));
  const cell = (sc, bc) => { const c = comp.filter(r => r.scene === sc && Math.abs(r.b_c - bc) < 1e-9); return c.length ? c.map(r => r.answer_label).join('、') : '-'; };
  const bcs = CONFIG.compDemoBcIndex.map(i => CONFIG.bLevels[i]);
  return `<div style="max-width:980px;margin:0 auto;text-align:left;">
    <h3>1C′ 見えの変化（P-008 の代替：比較）：デモの${res.length}試行と再認テストが終わりました</h3>
    <div style="font-size:15px;background:#e8f1ff;padding:8px;">
      <b>比較の答え</b>（基準の b = ${f3(CONFIG.bLevels[CONFIG.compStdBIndex])} をシーンの上で見せ、灰色の背景で比較用の点 b_c を見せた。「せわしない」を b_c が大きい側とみなす）
      <table style="font-size:13px;border-collapse:collapse;margin-top:4px;" border="1" cellpadding="3">
        <tr><th>シーン</th>${bcs.map(bc => `<th>b_c = ${f3(bc)}</th>`).join('')}</tr>
        ${['leaf', 'fly'].map(sc => `<tr><td>${sceneName(sc)}</td>${bcs.map(bc => `<td>${cell(sc, bc)}</td>`).join('')}</tr>`).join('')}</table>
      本番では 5水準の b_c × 3回の答えから、シーンごとの「見えた b」（比較の PSE）を階層モデルで推定し、シーン間の差を再現の差の代わりに使う（P-008 の1）。
      デモの数試行は目安にならない。<br>
      比較の応答時間の平均 ${f1(mComp)} 秒、判断の応答時間の平均 ${f1(mJud)} 秒（P-008 は応答 1.2 秒と仮定）。
      この値で 1C′ の本試行（比較30・判断18）を見積もると <b>約${(estYou / 60).toFixed(1)} 分</b>（P-008 の見積もり 約${(estP008 / 60).toFixed(1)} 分。
      応答以外は P-008・05 の値のまま。課題の指定は独立の画面にせず時間を足していない。推定）。</div>
    <p style="font-size:14px;background:#fff4d6;padding:6px;">［仮置き］P-008 は尋ね方を (i)「せわしない／ゆったり」と (ii)「左右の2つの点のどちらが1つ目の点に近いか」の二つで未定としている。
      デモは (i) にした（README の 1Cp-question）。(i) は語が b の向きを示すので、語そのものが生き物らしさの判断を誘うおそれがある（P-008）。
      基準の b（3/6）、b_c の水準（2/6・4/6。本番は5水準）、キー（F = ゆったり、J = せわしない）、教示文、課題名を比較用の点の上に出す知らせ方も仮置き。
      1C′ は判定待ちの P-008 の手続きで、改訂案 05 にはない。P-008 は、P-007 の予備A2 の追従の基準に届かなかった場合の代替である。</p>
    <p style="font-size:13px;">本番の 1C′ は 比較30試行（2シーン × 境界付近の1 b × 5 b_c × 3回）＋ 判断18試行 ＋ 再認。デモは 比較4 ＋ 判断2 ＋ 再認4。</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>課題</th><th>シーン</th><th>提示した b</th><th>比較用の点 b_c</th><th>答え</th><th>応答時間 s</th><th>各段階の実測 ms</th></tr>${rows}</table>
    ${recogTable(exp)}</div>`;
}

// 1B の終了画面：提示時間ごとの応答（シーン別の「生きている」の数）、各段階の実測時間、表示中の風の回数、1B の時間の見積もり。
function endScreen1B() {
  const items = judgeRows('1B');
  const main = items.filter(x => !x.r.extreme);
  const durs = [CONFIG.dotSec, CONFIG.dotShortSec];
  const sumRows = durs.map(ds => `<tr><td>${ds} 秒</td>
      ${['leaf', 'fly'].map(sc => `<td>${aliveCell(main.filter(x => x.r.dot_sec === ds && x.r.scene === sc))}</td>`).join('')}
      <td>${f1(mean(main.filter(x => x.r.dot_sec === ds).map(x => x.r.rt)) / 1000)}</td>
      <td>${f1(mean(main.filter(x => x.r.dot_sec === ds).map(x => x.r.visible_bursts)))}</td></tr>`).join('');
  const rows = items.map(({ r, d }) => `<tr><td>${r.trial_no}</td><td>${typeLabel(r)}</td><td>${r.dot_sec} 秒</td><td>${sceneName(r.scene)}</td><td>${r.b.toFixed(3)}</td>
      <td>${fmtResp(r)}</td><td>${Math.round(r.rt)}</td><td>${r.visible_bursts}</td><td style="font-size:11px;">${phaseText(d.phase_log)}</td></tr>`).join('');
  // 05 §2：3.3 秒 約6.4 秒、1.5 秒 約4.6 秒（応答 1.2 を含む）。1B は各 40 試行で 40 × 6.4 + 40 × 4.6 = 440 秒 ≒ 7.3 分。
  const est05 = 40 * (fixedOf(CONFIG.dotSec) + CONFIG.respAssumedSec) + 40 * (fixedOf(CONFIG.dotShortSec) + CONFIG.respAssumedSec);
  const mRt = mean(items.map(x => x.r.rt / 1000));
  const estYou = 40 * (fixedOf(CONFIG.dotSec) + mRt) + 40 * (fixedOf(CONFIG.dotShortSec) + mRt);
  return `<div style="max-width:960px;margin:0 auto;text-align:left;">
    <h3>1B σ との関係：デモの${items.length}試行と再認テストが終わりました</h3>
    <div style="font-size:15px;background:#e8f1ff;padding:8px;">
      <b>提示時間ごとの応答</b>（両端の b を除く。「生きている」と答えた数 / 試行数。試行が少ないので、シーンの効果や提示時間の効果の目安にはならない）
      <table style="font-size:13px;border-collapse:collapse;margin-top:4px;" border="1" cellpadding="3">
        <tr><th>点の提示時間</th><th>${sceneName('leaf')}</th><th>${sceneName('fly')}</th><th>応答時間の平均 s</th><th>表示中の風の回数の平均</th></tr>${sumRows}</table>
      判断の応答時間の平均 ${f1(mRt)} 秒（05 の見積もりは約1.2 秒）。この値で 1B の本試行（3.3 秒 40・1.5 秒 40）を見積もると
      <b>約${isNaN(estYou) ? '-' : (estYou / 60).toFixed(1)} 分</b>（05 の見積もり 約${(est05 / 60).toFixed(1)} 分。固視・シーン・点・空白・試行間隔は 05 の値のまま。両端の b の試行は含めていない。推定）。</div>
    ${extremeBox(items)}
    <p style="font-size:14px;background:#fff4d6;padding:6px;">［仮置き］b の水準（2/6・4/6）、3.3 秒と 1.5 秒を同じブロックで無作為に混ぜる並べ方、両端の b の試行を 3.3 秒にすること、
      教示の「点が動く時間は、試行によって長いときと短いときがある」の一文は、01・05・P-002 に値や文がないので仮に決めた（README の表を参照）。
      ［判定待ちの提案］P-005 は 1B を主な問いから外し、予備A1 の JND の比 r と検出力シミュレーションの結果しだいで行う副次の問いにする案。
      P-006 は予備A1 で表示中の風の回数を記録して確かめる案（「風の回数」の列はその確認用）。代替A（1.5 秒だけ windSpanSec を変える）・代替B（点のコントラスト）は予備A1 の結果しだいの候補なので、デモでは採らない。
      どちらも 1試行の流れは変えないので、デモの 1B の流れは 05 どおり。</p>
    <p style="font-size:13px;">本番の 1B は 05 では 判断80試行（2シーン × 2提示時間 × 5 b × 4回）＋ 再認8問。試行の配分は P-005 の3のシミュレーションで決める（P-005 の5）。
      デモは 判断8（2シーン × 2提示時間 × 2 b × 1回）＋ 両端2 ＋ 再認4。</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>種類</th><th>提示時間</th><th>シーン</th><th>b</th><th>応答（確信）</th><th>応答時間 ms</th><th>表示中の風</th><th>各段階の実測 ms</th></tr>${rows}</table>
    ${recogTable('1B')}</div>`;
}
// 1D の終了画面：シーンの順序ごとの応答、各段階の実測時間、1D の時間の見積もり。
function endScreen1D() {
  const items = judgeRows('1D');
  const main = items.filter(x => !x.r.extreme);
  const orderLabel = { 'scene-after': 'シーンが後', 'scene-first': 'シーンが先' };
  const sumRows = ['scene-after', 'scene-first'].map(o => `<tr><td>${orderLabel[o]}</td>
      ${['leaf', 'fly'].map(sc => `<td>${aliveCell(main.filter(x => x.r.scene_order === o && x.r.scene === sc))}</td>`).join('')}
      <td>${f1(mean(main.filter(x => x.r.scene_order === o).map(x => x.r.rt)) / 1000)}</td></tr>`).join('');
  const rows = items.map(({ r, d }) => `<tr><td>${r.trial_no}</td><td>${typeLabel(r)}</td><td>${orderLabel[r.scene_order]}</td><td>${sceneName(r.scene)}</td><td>${r.b.toFixed(3)}</td>
      <td>${fmtResp(r)}</td><td>${Math.round(r.rt)}</td><td style="font-size:11px;">${phaseText(d.phase_log)}</td></tr>`).join('');
  // 05 §2：シーンが後 約6.9 秒、シーンが先 約6.4 秒。1D は 40 × 6.9 + 20 × 6.4 = 404 秒 ≒ 6.7 分。
  const afterFixed = (CONFIG.fixationMs + CONFIG.dotSec * 1000 + CONFIG.postDotBlankMs + CONFIG.postSceneMs + CONFIG.blankMs + CONFIG.itiMs) / 1000;
  const firstFixed = fixedOf(CONFIG.dotSec);
  const est05 = 40 * (afterFixed + CONFIG.respAssumedSec) + 20 * (firstFixed + CONFIG.respAssumedSec);
  const mRt = mean(items.map(x => x.r.rt / 1000));
  const estYou = 40 * (afterFixed + mRt) + 20 * (firstFixed + mRt);
  return `<div style="max-width:960px;margin:0 auto;text-align:left;">
    <h3>1D 判断の段階の効果：デモの${items.length}試行と再認テストが終わりました</h3>
    <div style="font-size:15px;background:#e8f1ff;padding:8px;">
      <b>シーンの順序ごとの応答</b>（両端の b を除く。「生きている」と答えた数 / 試行数。試行が少ないので、シーンの効果の目安にはならない）
      <table style="font-size:13px;border-collapse:collapse;margin-top:4px;" border="1" cellpadding="3">
        <tr><th>順序</th><th>${sceneName('leaf')}</th><th>${sceneName('fly')}</th><th>応答時間の平均 s</th></tr>${sumRows}</table>
      判断の応答時間の平均 ${f1(mRt)} 秒（05 の見積もりは約1.2 秒）。この値で 1D の本試行（シーンが後 40・先 20）を見積もると
      <b>約${isNaN(estYou) ? '-' : (estYou / 60).toFixed(1)} 分</b>（05 の見積もり 約${(est05 / 60).toFixed(1)} 分。応答以外は 05 の値のまま。両端の b の試行は含めていない。推定）。</div>
    ${extremeBox(items)}
    <p style="font-size:14px;background:#fff4d6;padding:6px;">［仮置き］b の水準（2/6・4/6）、シーンが先の試行の b（同じ2水準から重ならないように無作為）、両端の b の試行をシーンが先にすること、
      シーンが後の試行の固視を灰色の背景に出すこと、中立背景（仮）の色、教示で「背景が点の後に出るときがある」と先に伝えること、再認テストで中立背景を問わないことは、
      01・05・P-002 に値や文がないので仮に決めた（README の表を参照）。</p>
    <p style="font-size:13px;">本番の 1D は 05 では シーンが後40試行（2シーン × 5 b × 4回）＋ シーンが先20試行（2シーン × 5 b × 2回）＋ 再認8問に、P-002 の両端の b の判断を数試行加える。
      デモは 後4 ＋ 先2 ＋ 両端2 ＋ 再認4。</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>種類</th><th>順序</th><th>シーン</th><th>b</th><th>応答（確信）</th><th>応答時間 ms</th><th>各段階の実測 ms</th></tr>${rows}</table>
    ${recogTable('1D')}</div>`;
}
const endScreen = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => ({ '1A': endScreen1A, '1B': endScreen1B, '1C': endScreen1C, '1C′': endScreen1Cp, '1D': endScreen1D })[state.exp](),
  choices: ['別の実験を選ぶ', '終わる'],
  data: { demo_screen: 'end' },
};

const loop = {
  timeline: [selectScreen, instructions, {
    timeline: [fullscreen],
    conditional_function: () => !document.fullscreenElement,
  }, trialsBlockList, recogBlock, endScreen],
  loop_function: (data) => data.filter({ demo_screen: 'end' }).last(1).values()[0].response === 0,
};

const goodbye = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: '<p>デモを終わります。ページを再読み込みすると最初に戻ります。</p>',
  choices: 'NO_KEYS',
  data: { demo_screen: 'goodbye' },
  on_load: () => { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); },
};

jsPsych.run([loop, goodbye]);
})();
