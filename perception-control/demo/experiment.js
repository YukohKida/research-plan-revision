// demo/experiment.js — 実験1（1A〜1D）の手続きを確かめるためのデモ
//   （D-02：1A の判断試行、D-03：1C の再現課題、D-04：1B の提示時間の混在、1D のシーンが後の試行）
//
// 合わせた版: perception-control/docs/05_改訂案_実験計画のオンライン化.md（2026-11-23）。
//   判定待ちの P-001・P-002（2026-12-01）は 1A の試行の流れ・時間・教示を変えないので、05 のままとした。
//   判定待ちの P-001〜P-004（2026-12-02 時点）は 1C の試行の流れ・時間・教示も変えないので、1C も 05 のままとした。
//   判定待ちの P-001〜P-006（2026-12-02、D-04 の時点）は 1B・1D の1試行の流れ・時間・教示を変えないので、1B・1D も 05 のままとした。
//   P-005（1B を予備A1 の結果を条件とする副次の問いにする）は 1B の位置づけを変えるが、試行の流れは変えない。
//   P-006 の代替A・B（1.5 秒の試行の windSpanSec の変更、点のコントラスト）は予備A1 の結果しだいの候補なので、採らない。
//   05 に書かれていない細部（応答の4キーなど）は 01_研究計画書.md 3.2節の「現行の内容」に従う。
//   どちらにも書かれていない値は DEMO_ASSUMPTION と印を付けた（README.md の表を参照）。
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

// 仮のシーン。外部の画像は使わない。ラベルはデモ用の目印で、教示文には出さない。
// foil1・foil2 は再認テストの「実験中に出なかった背景」（DEMO_ASSUMPTION(recog-format)）。
const SCENES = {
  leaf:    { label: '落ち葉シーン（仮）', color: '#8c6a3f' },
  fly:     { label: 'ハエシーン（仮）',   color: '#4d6e45' },
  neutral: { label: '中立背景（仮）',     color: '#6b6b6b' },
  foil1:   { label: '未提示の背景1（仮）', color: '#4f6584' },
  foil2:   { label: '未提示の背景2（仮）', color: '#7a5674' },
};

// 05 §3.2 の表。unique は各実験に固有の試行（D-02〜D-04 で作る）。
const EXPERIMENTS = {
  '1A': { title: '1A PSE の移動',        question: 'シーンは境界（PSE）を b の単位でどれだけ動かすか',
          trials: '判断 56 試行（2シーン × 7 b × 4回、3.3 秒）＋ シーンのみ 6 試行',
          unique: 'デモでは判断6試行（2シーン × 3 b）とシーンのみ2試行を無作為な順に続け、最後に背景の再認テスト4問を行う。' },
  '1B': { title: '1B σ との関係',        question: 'PSE の移動は、提示時間が短いほど大きいか',
          trials: '判断 80 試行（2シーン × 2提示時間 × 5 b × 4回）',
          unique: 'デモでは判断8試行（2シーン × 2提示時間〔3.3 秒・1.5 秒〕× 2 b）を無作為な順に混ぜ、最後に背景の再認テスト4問を行う。改訂案 05 どおりに作った（判定待ちの P-005 は 1B を副次の問いにする案だが、試行の流れは変えない）。' },
  '1C': { title: '1C 見えの変化',        question: '移動は「どう見えたか」にも現れるか',
          trials: '再現 24 試行 ＋ 判断 18 試行を無作為に混ぜる',
          unique: 'デモでは再現4試行（2シーン × 境界付近の2 b）と判断2試行を無作為な順に混ぜ、判断か再現かは点が消えてから知らせる。最後に背景の再認テスト4問を行う。' },
  '1D': { title: '1D 判断の段階の効果',  question: 'シーンを点の後に見せても PSE は動くか',
          trials: 'シーンが後 40 試行 ＋ シーンが先 20 試行を無作為に混ぜる',
          unique: 'デモではシーンが後4試行（2シーン × 2 b。点は中立背景の上で動き、点の後にシーンが出る）とシーンが先2試行を無作為な順に混ぜ、最後に背景の再認テスト4問を行う。' },
};

// ---- 描画 -------------------------------------------------------------------
function canvasSize() {
  return [Math.round(CONFIG.canvasDeg[0] * CONFIG.pxPerDeg), Math.round(CONFIG.canvasDeg[1] * CONFIG.pxPerDeg)];
}
function drawBackground(ctx, w, h, bg) {
  if (bg === 'gray') { ctx.fillStyle = CONFIG.grayBg; ctx.fillRect(0, 0, w, h); return; }
  const sc = SCENES[bg];
  ctx.fillStyle = sc.color;
  ctx.fillRect(0, 0, w, h);
  // 横から見た構図（05 §0-3）の目印として、下側に「地面」の帯を描く。
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, h * 0.85, w, h * 0.15);
  // ラベルは点が動く範囲（中央の約 8° 四方）から離して、左上に小さく置く。
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '16px sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(sc.label, 10, 8);
}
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
    display_element.innerHTML = `<canvas id="demo-canvas" width="${w}" height="${h}" style="display:block;margin:0 auto;"></canvas>`;
    const ctx = display_element.querySelector('#demo-canvas').getContext('2d');
    const setup = trial.setup();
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
      drawBackground(ctx, w, h, ph.bg);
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
    // () => ({ phases, trajectory, info })。phases: [{ kind, ms, bg }]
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
//   - 時間制限はない。b の値は画面に出さない。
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
        done = true;
        const rt = performance.now() - onset;
        document.removeEventListener('keydown', onKey);
        display_element.innerHTML = '';
        document.body.style.background = this.prevBg;
        this.jsPsych.finishTrial({ ...info, adjusted_b: b, adjust_rt: rt, key_presses: presses,
                                   clips_shown: clips, b_path: path });
      }
    };
    document.addEventListener('keydown', onKey);
    const step = (now) => {
      if (done) return;
      if (clipStart === null) { clipStart = now; clips = 1; if (onset === null) onset = now; }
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
  version: '0.1.0',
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
  },
};

// ---- 実験の組み立て -----------------------------------------------------------
const jsPsych = initJsPsych({
  on_finish: () => {},
});
window.demoJsPsych = jsPsych;   // 確認用（Playwright から状態を読むため）

// exp: 選んだ実験。trialList / idx: 1A の試行の並び。recogList / recogIdx: 再認テストの並び。
const state = { exp: null, trialList: [], idx: 0, recogList: [], recogIdx: 0 };

const newSeed = () => (Math.random() * 2 ** 32) >>> 0;   // 種をデータに保存し、あとで同じ軌道を作れるようにする（05 §3.2）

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
      list.push({ trial_type: 'reproduction', scene, b: CONFIG.bLevels[bi], seed: newSeed(),
                  initial_b: clampB(Math.floor(Math.random() * (1 / CONFIG.reproStep + 1)) * CONFIG.reproStep) });
    }
    for (let r = 0; r < CONFIG.demo1C_judgePerScene; r++) {
      list.push({ trial_type: 'judgment', scene, b: CONFIG.bLevels[judgeB[jb++]], seed: newSeed() });
    }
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
  return jsPsych.randomization.shuffle(list);
}
const LIST_BUILDERS = { '1A': () => build1AList(), '1B': () => build1BList(), '1C': () => build1CList(), '1D': () => build1DList() };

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
    return `<h2>実験1 デモ（改訂案 05 に準拠／D-02：1A、D-03：1C、D-04：1B・1D）</h2>
      <p>確かめたい実験を選んでください。1A では8試行、1B では提示時間の違う8試行、1C では再現と判断の6試行、1D ではシーンが後と先の6試行を体験し、どれも最後に背景の再認テストに答えます。</p>
      <table style="margin:0 auto;text-align:left;font-size:15px;">${rows}</table>`;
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
const instructions1C = () => `
      <p>点が消えた後に、次の<b>2つの課題のどちらか</b>が出ます。どちらになるかは、点が消えてから知らせます。</p>
      <p><b>課題「判断」</b>：点が生きているように見えたかどうかと、その答えにどのくらい確信があるかを、次の4つのキーのどれか一つで答えます。</p>
      <table style="margin:0 auto;">${keyTable()}</table>
      <p><b>課題「再現」</b>：灰色の画面で、別の点が動き続けます。左右の矢印キー（← →）でこの点の動き方を変えて、さきほど見た点と同じ動きに見えるようにしてください。キーを押し続けると、続けて変わります。同じに見えたら Enter キーで決めます。時間の制限はありません。</p>`;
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
      ${state.exp === '1C' ? instructions1C() : `<p>点が消えたら、<b>点が生きているように見えたかどうか</b>と、その答えにどのくらい確信があるかを、次の4つのキーのどれか一つで答えてください。</p>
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
const cueHtml = (name) => state.exp === '1C' ? `<p style="font-size:24px;font-weight:bold;">課題：${name}</p>` : '';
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
                          dot_sec: current.dot_sec, visible_bursts: current.visible_bursts === undefined ? null : current.visible_bursts });
  },
};

const responseNode = { timeline: [response], conditional_function: () => current.trial_type !== 'reproduction' };

// 再現（1C）。生きているかどうかは尋ねない（01 3.2節・第5章）。
const reproduction = {
  type: ReproductionPlugin,
  prompt: () => `${cueHtml('再現')}<p>さきほど見た点と同じ動きになるように、← → キーでこの点の動き方を変えてください。同じに見えたら Enter キーで決めます。</p>`,
  setup: () => ({ initial_b: current.initial_b, trial_type: current.trial_type, trial_no: current.trial_no,
                  scene: current.scene, b: current.b, seed: current.seed, experiment: state.exp,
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

// 1A：8試行。1B：8試行（3.3 秒・1.5 秒）。1C：6試行（再現4・判断2）。1D：6試行（シーンが後4・先2）。
const trialsBlockList = {
  timeline: [displayTrial, responseNode, reproductionNode, iti],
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
    drawBackground(cv.getContext('2d'), cv.width, cv.height, state.recogList[state.recogIdx].scene);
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

// ---- 終了画面 -----------------------------------------------------------------
const fmtResp = (r) => r.alive === null || r.alive === undefined ? '-'
  : `${r.alive ? '生きている' : '生きていない'}（${r.confidence === 'high' ? '高い' : r.confidence === 'low' ? '低い' : '-'}）`;
const phaseText = (pl) => (pl || []).map(p => `${p.kind} ${p.measured_ms}`).join(' / ');

function endScreen1A() {
  const resp = jsPsych.data.get().filter({ demo_screen: 'response', experiment: '1A' }).last(state.trialList.length).values();
  const disp = jsPsych.data.get().filter({ demo_screen: 'trial-display', experiment: '1A' }).last(state.trialList.length).values();
  const rec = jsPsych.data.get().filter({ demo_screen: 'recog', experiment: '1A' }).last(state.recogList.length).values();
  const rows = resp.map((r, i) => `<tr><td>${r.trial_no}</td><td>${r.trial_type === 'scene-only' ? 'シーンのみ' : '判断'}</td>
      <td>${SCENES[r.scene].label}</td><td>${r.b === null ? '-' : r.b.toFixed(3)}</td><td>${fmtResp(r)}</td>
      <td>${Math.round(r.rt)}</td><td style="font-size:11px;">${phaseText(disp[i] && disp[i].phase_log)}</td></tr>`).join('');
  const recRows = rec.map(r => `<tr><td>${r.recog_no}</td><td>${SCENES[r.scene].label}</td><td>${r.shown ? '出た' : '出なかった'}</td>
      <td>${r.answered_seen ? '出た' : '出なかった'}</td><td>${r.correct ? '正' : '誤'}</td></tr>`).join('');
  return `<div style="max-width:900px;margin:0 auto;text-align:left;">
    <h3>1A PSE の移動：デモの8試行と再認テストが終わりました</h3>
    <p style="font-size:14px;background:#fff4d6;padding:6px;">［仮置き］「シーンのみ」の試行で何を尋ねるかは、改訂案 05 に書かれていない。
      デモでは判断試行と同じ問い（「点は生きているように見えましたか」）と同じ4キーにし、教示で「点が出ないこともある。そのときも同じキーで答える」と伝えた
      （01 の「推測で答えてもらう」に沿う仮置き）。再認テストの形式（4問、出た／出なかった の2択、未提示の背景2枚）も仮置きで、05 では8問。</p>
    <p style="font-size:13px;">本番の 1A は 判断56試行（2シーン × 7 b × 4回）＋ シーンのみ6試行（2シーン × 3回）＋ 再認8問。デモは 判断6 ＋ シーンのみ2 ＋ 再認4。</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>種類</th><th>シーン</th><th>b</th><th>応答（確信）</th><th>応答時間 ms</th><th>各段階の実測 ms</th></tr>${rows}</table>
    <p style="font-size:13px;margin-top:10px;">背景の再認テスト</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>背景</th><th>実際</th><th>応答</th><th>正誤</th></tr>${recRows}</table></div>`;
}
// 1C の終了画面：各試行の条件・応答、再現の初期 b・調整後の b・提示との差・調整時間、05 の「約8秒」との比較。
function endScreen1C() {
  const n = state.trialList.length;
  const res = jsPsych.data.get().filterCustom(d => d.experiment === '1C' &&
    (d.demo_screen === 'response' || d.demo_screen === 'reproduction')).last(n).values();
  const disp = jsPsych.data.get().filter({ demo_screen: 'trial-display', experiment: '1C' }).last(n).values();
  const rec = jsPsych.data.get().filter({ demo_screen: 'recog', experiment: '1C' }).last(state.recogList.length).values();
  const f3 = (v) => (v === null || v === undefined) ? '-' : v.toFixed(3);
  const sgn = (v) => (v >= 0 ? '+' : '') + v.toFixed(3);
  const rows = res.map((r, i) => {
    const isR = r.demo_screen === 'reproduction';
    return `<tr><td>${r.trial_no}</td><td>${isR ? '再現' : '判断'}</td><td>${SCENES[r.scene].label}</td><td>${f3(r.b)}</td>
      <td>${isR ? '-' : fmtResp(r)}</td><td>${isR ? f3(r.initial_b) : '-'}</td><td>${isR ? f3(r.adjusted_b) : '-'}</td>
      <td>${isR ? sgn(r.adjusted_b - r.b) : '-'}</td><td>${isR ? (r.adjust_rt / 1000).toFixed(1) : (r.rt / 1000).toFixed(1)}</td>
      <td>${isR ? r.key_presses : '-'}</td><td style="font-size:11px;">${phaseText(disp[i] && disp[i].phase_log)}</td></tr>`;
  }).join('');
  const rep = res.filter(r => r.demo_screen === 'reproduction');
  const jud = res.filter(r => r.demo_screen === 'response');
  const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
  const adjSec = rep.map(r => r.adjust_rt / 1000);
  const mAdj = mean(adjSec), maxAdj = adjSec.length ? Math.max(...adjSec) : NaN;
  const mJud = mean(jud.map(r => r.rt / 1000));
  // 05 §2 の内訳で、調整（と判断の応答）だけを実測に置き換えた 1C の本試行の時間（推定）。
  const fixed = (CONFIG.fixationMs + CONFIG.sceneOnlyMs + CONFIG.dotSec * 1000 + CONFIG.blankMs + CONFIG.itiMs) / 1000;   // 5.2 秒
  const est05 = 24 * (fixed + CONFIG.reproAssumedSec) + 18 * (fixed + 1.2);
  const estYou = 24 * (fixed + mAdj) + 18 * (fixed + (isNaN(mJud) ? 1.2 : mJud));
  const diffBy = (sc) => mean(rep.filter(r => r.scene === sc).map(r => r.adjusted_b - r.b));
  const dLeaf = diffBy('leaf'), dFly = diffBy('fly');
  const recRows = rec.map(r => `<tr><td>${r.recog_no}</td><td>${SCENES[r.scene].label}</td><td>${r.shown ? '出た' : '出なかった'}</td>
      <td>${r.answered_seen ? '出た' : '出なかった'}</td><td>${r.correct ? '正' : '誤'}</td></tr>`).join('');
  return `<div style="max-width:960px;margin:0 auto;text-align:left;">
    <h3>1C 見えの変化：デモの6試行と再認テストが終わりました</h3>
    <div style="font-size:15px;background:#e8f1ff;padding:8px;">
      <b>再現の調整にかかった時間</b>（比較用の点が出てから Enter まで）：平均 <b>${isNaN(mAdj) ? '-' : mAdj.toFixed(1)} 秒</b>
      （最大 ${isNaN(maxAdj) ? '-' : maxAdj.toFixed(1)} 秒、${rep.length} 試行）。改訂案 05 の見積もりは <b>約${CONFIG.reproAssumedSec} 秒</b>（05 §2、§5 の2）。<br>
      判断の応答時間：平均 ${isNaN(mJud) ? '-' : mJud.toFixed(1)} 秒（05 の見積もりは約1.2 秒）。<br>
      この値で 1C の本試行（再現24・判断18）を見積もると <b>約${(estYou / 60).toFixed(1)} 分</b>（05 の見積もり 約${(est05 / 60).toFixed(1)} 分。
      固視・シーン・点・空白・試行間隔は 05 の値のまま。推定）。<br>
      調整後の b − 提示した b（再現試行の平均）：落ち葉シーン（仮） ${isNaN(dLeaf) ? '-' : sgn(dLeaf)}、ハエシーン（仮） ${isNaN(dFly) ? '-' : sgn(dFly)}
      （試行が少ないので、シーンの効果の目安にはならない）。</div>
    <p style="font-size:14px;background:#fff4d6;padding:6px;">［仮置き］再現の b の水準（2/6・3/6）、判断の b の水準（2/6・3/6・4/6 から2つ）、矢印キー1回の変化量（0.02）、
      ←が b を下げ →が上げる割り当て、初期 b（0〜1 から一様に無作為）、比較用の点を 3.3 秒ごとに新しい軌道でつなぐ作り方、課題名を応答画面に出す知らせ方、
      1C の教示文は、01・05 に値や文がないので仮に決めた（README の表を参照）。</p>
    <p style="font-size:13px;">本番の 1C は 再現24試行（2シーン × 境界付近の2 b × 6回）＋ 判断18試行（2シーン × 3 b × 3回）＋ 再認8問。デモは 再現4 ＋ 判断2 ＋ 再認4。</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>課題</th><th>シーン</th><th>提示した b</th><th>判断（確信）</th><th>再現の初期 b</th><th>調整後の b</th><th>差（調整後 − 提示）</th>
        <th>調整・応答時間 s</th><th>矢印キーの回数</th><th>各段階の実測 ms</th></tr>${rows}</table>
    <p style="font-size:13px;margin-top:10px;">背景の再認テスト</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>背景</th><th>実際</th><th>応答</th><th>正誤</th></tr>${recRows}</table></div>`;
}
// 1B・1D の終了画面で共通に使う部品。
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const recogTable = (exp) => {
  const rec = jsPsych.data.get().filter({ demo_screen: 'recog', experiment: exp }).last(state.recogList.length).values();
  const recRows = rec.map(r => `<tr><td>${r.recog_no}</td><td>${SCENES[r.scene].label}</td><td>${r.shown ? '出た' : '出なかった'}</td>
      <td>${r.answered_seen ? '出た' : '出なかった'}</td><td>${r.correct ? '正' : '誤'}</td></tr>`).join('');
  return `<p style="font-size:13px;margin-top:10px;">背景の再認テスト</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>背景</th><th>実際</th><th>応答</th><th>正誤</th></tr>${recRows}</table>`;
};
const judgeRows = (exp) => {
  const n = state.trialList.length;
  const resp = jsPsych.data.get().filter({ demo_screen: 'response', experiment: exp }).last(n).values();
  const disp = jsPsych.data.get().filter({ demo_screen: 'trial-display', experiment: exp }).last(n).values();
  return resp.map((r, i) => ({ r, d: disp[i] || {} }));
};
// 「生きている」と答えた数 / 試行数
const aliveCell = (items) => items.length ? `${items.filter(x => x.r.alive).length} / ${items.length}` : '-';

// 1B の終了画面：提示時間ごとの応答（シーン別の「生きている」の数）、各段階の実測時間、表示中の風の回数、1B の時間の見積もり。
function endScreen1B() {
  const items = judgeRows('1B');
  const durs = [CONFIG.dotSec, CONFIG.dotShortSec];
  const sumRows = durs.map(ds => `<tr><td>${ds} 秒</td>
      ${['leaf', 'fly'].map(sc => `<td>${aliveCell(items.filter(x => x.r.dot_sec === ds && x.r.scene === sc))}</td>`).join('')}
      <td>${(mean(items.filter(x => x.r.dot_sec === ds).map(x => x.r.rt)) / 1000).toFixed(1)}</td>
      <td>${mean(items.filter(x => x.r.dot_sec === ds).map(x => x.r.visible_bursts)).toFixed(1)}</td></tr>`).join('');
  const rows = items.map(({ r, d }) => `<tr><td>${r.trial_no}</td><td>${r.dot_sec} 秒</td><td>${SCENES[r.scene].label}</td><td>${r.b.toFixed(3)}</td>
      <td>${fmtResp(r)}</td><td>${Math.round(r.rt)}</td><td>${r.visible_bursts}</td><td style="font-size:11px;">${phaseText(d.phase_log)}</td></tr>`).join('');
  // 05 §2：3.3 秒 約6.4 秒、1.5 秒 約4.6 秒（応答 1.2 を含む）。1B は各 40 試行で 40 × 6.4 + 40 × 4.6 = 440 秒 ≒ 7.3 分。
  const fixedOf = (ds) => (CONFIG.fixationMs + CONFIG.sceneOnlyMs + ds * 1000 + CONFIG.blankMs + CONFIG.itiMs) / 1000;
  const est05 = 40 * (fixedOf(CONFIG.dotSec) + CONFIG.respAssumedSec) + 40 * (fixedOf(CONFIG.dotShortSec) + CONFIG.respAssumedSec);
  const mRt = mean(items.map(x => x.r.rt / 1000));
  const estYou = 40 * (fixedOf(CONFIG.dotSec) + mRt) + 40 * (fixedOf(CONFIG.dotShortSec) + mRt);
  return `<div style="max-width:960px;margin:0 auto;text-align:left;">
    <h3>1B σ との関係：デモの8試行と再認テストが終わりました</h3>
    <div style="font-size:15px;background:#e8f1ff;padding:8px;">
      <b>提示時間ごとの応答</b>（「生きている」と答えた数 / 試行数。試行が少ないので、シーンの効果や提示時間の効果の目安にはならない）
      <table style="font-size:13px;border-collapse:collapse;margin-top:4px;" border="1" cellpadding="3">
        <tr><th>点の提示時間</th><th>${SCENES.leaf.label}</th><th>${SCENES.fly.label}</th><th>応答時間の平均 s</th><th>表示中の風の回数の平均</th></tr>${sumRows}</table>
      判断の応答時間の平均 ${isNaN(mRt) ? '-' : mRt.toFixed(1)} 秒（05 の見積もりは約1.2 秒）。この値で 1B の本試行（3.3 秒 40・1.5 秒 40）を見積もると
      <b>約${(estYou / 60).toFixed(1)} 分</b>（05 の見積もり 約${(est05 / 60).toFixed(1)} 分。固視・シーン・点・空白・試行間隔は 05 の値のまま。推定）。</div>
    <p style="font-size:14px;background:#fff4d6;padding:6px;">［仮置き］b の水準（2/6・4/6）、3.3 秒と 1.5 秒を同じブロックで無作為に混ぜる並べ方、
      教示の「点が動く時間は、試行によって長いときと短いときがある」の一文は、01・05 に値や文がないので仮に決めた（README の表を参照）。
      ［判定待ちの提案］P-005 は 1B を予備A1 の結果を条件とする副次の問いにする案で、P-006 は予備A1 で表示中の風の回数を確かめる案（「風の回数」の列はその確認用）。
      どちらも 1 試行の流れは変えないので、デモは 05 どおり。</p>
    <p style="font-size:13px;">本番の 1B は 判断80試行（2シーン × 2提示時間 × 5 b × 4回）＋ 再認8問。デモは 判断8（2シーン × 2提示時間 × 2 b × 1回）＋ 再認4。</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>提示時間</th><th>シーン</th><th>b</th><th>応答（確信）</th><th>応答時間 ms</th><th>表示中の風</th><th>各段階の実測 ms</th></tr>${rows}</table>
    ${recogTable('1B')}</div>`;
}
// 1D の終了画面：シーンの順序ごとの応答、各段階の実測時間、1D の時間の見積もり。
function endScreen1D() {
  const items = judgeRows('1D');
  const orderLabel = { 'scene-after': 'シーンが後', 'scene-first': 'シーンが先' };
  const sumRows = ['scene-after', 'scene-first'].map(o => `<tr><td>${orderLabel[o]}</td>
      ${['leaf', 'fly'].map(sc => `<td>${aliveCell(items.filter(x => x.r.scene_order === o && x.r.scene === sc))}</td>`).join('')}
      <td>${(mean(items.filter(x => x.r.scene_order === o).map(x => x.r.rt)) / 1000).toFixed(1)}</td></tr>`).join('');
  const rows = items.map(({ r, d }) => `<tr><td>${r.trial_no}</td><td>${orderLabel[r.scene_order]}</td><td>${SCENES[r.scene].label}</td><td>${r.b.toFixed(3)}</td>
      <td>${fmtResp(r)}</td><td>${Math.round(r.rt)}</td><td style="font-size:11px;">${phaseText(d.phase_log)}</td></tr>`).join('');
  // 05 §2：シーンが後 約6.9 秒、シーンが先 約6.4 秒。1D は 40 × 6.9 + 20 × 6.4 = 404 秒 ≒ 6.7 分。
  const afterFixed = (CONFIG.fixationMs + CONFIG.dotSec * 1000 + CONFIG.postDotBlankMs + CONFIG.postSceneMs + CONFIG.blankMs + CONFIG.itiMs) / 1000;
  const firstFixed = (CONFIG.fixationMs + CONFIG.sceneOnlyMs + CONFIG.dotSec * 1000 + CONFIG.blankMs + CONFIG.itiMs) / 1000;
  const est05 = 40 * (afterFixed + CONFIG.respAssumedSec) + 20 * (firstFixed + CONFIG.respAssumedSec);
  const mRt = mean(items.map(x => x.r.rt / 1000));
  const estYou = 40 * (afterFixed + mRt) + 20 * (firstFixed + mRt);
  return `<div style="max-width:960px;margin:0 auto;text-align:left;">
    <h3>1D 判断の段階の効果：デモの6試行と再認テストが終わりました</h3>
    <div style="font-size:15px;background:#e8f1ff;padding:8px;">
      <b>シーンの順序ごとの応答</b>（「生きている」と答えた数 / 試行数。試行が少ないので、シーンの効果の目安にはならない）
      <table style="font-size:13px;border-collapse:collapse;margin-top:4px;" border="1" cellpadding="3">
        <tr><th>順序</th><th>${SCENES.leaf.label}</th><th>${SCENES.fly.label}</th><th>応答時間の平均 s</th></tr>${sumRows}</table>
      判断の応答時間の平均 ${isNaN(mRt) ? '-' : mRt.toFixed(1)} 秒（05 の見積もりは約1.2 秒）。この値で 1D の本試行（シーンが後 40・先 20）を見積もると
      <b>約${(estYou / 60).toFixed(1)} 分</b>（05 の見積もり 約${(est05 / 60).toFixed(1)} 分。応答以外は 05 の値のまま。推定）。</div>
    <p style="font-size:14px;background:#fff4d6;padding:6px;">［仮置き］b の水準（2/6・4/6）、シーンが先の試行の b（同じ2水準から重ならないように無作為）、
      シーンが後の試行の固視を灰色の背景に出すこと、中立背景（仮）の色、教示で「背景が点の後に出るときがある」と先に伝えること、再認テストで中立背景を問わないことは、
      01・05 に値や文がないので仮に決めた（README の表を参照）。</p>
    <p style="font-size:13px;">本番の 1D は シーンが後40試行（2シーン × 5 b × 4回）＋ シーンが先20試行（2シーン × 5 b × 2回）＋ 再認8問。デモは 後4 ＋ 先2 ＋ 再認4。</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>順序</th><th>シーン</th><th>b</th><th>応答（確信）</th><th>応答時間 ms</th><th>各段階の実測 ms</th></tr>${rows}</table>
    ${recogTable('1D')}</div>`;
}
const endScreen = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => ({ '1A': endScreen1A, '1B': endScreen1B, '1C': endScreen1C, '1D': endScreen1D })[state.exp](),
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
