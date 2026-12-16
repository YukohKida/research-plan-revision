// demo/experiment.js — 実験1（1A・1A-N・1B・1C・1C′・1D）の手続きを確かめるためのデモ
//
// 合わせた版（D-06、2026-12-15）:
//   projects/research-plan-revision/FINAL_PROPOSAL.md 第2節と WORKING_DRAFT.md（P-001〜P-019 の判定を反映した版）、
//   および 2026-12-15 の利用者の決定（12分以内を認める・1A に確信度を入れない、P-015 は 1A の後、
//   1A-N の再認は除外に使わない、はみ出す軌道は作り直す）。
//   FINAL_PROPOSAL.md 第4節の「デモと第2節の食い違い」10項目を解消した。主な変更：
//   - 判断は2キー（生きている／生きていない）。確信度は尋ねない。左右の割り当ては参加者ごとに入れ替える（P-011、3.0節）。
//   - 1D は P-016 の流れ（点の消失からシーンまで 1000 ms、マスク 300 ms、先と後で同じ長さ）と P-017 の配分（後:先 = 1:1、
//     両端の b は先と後に半分ずつ）。中立背景は位相スクランブル風の画像。
//   - 両端の b の判断を全実験に入れた（1C・1C′ にも。P-010・P-012）。
//   - 1A-N（P-015）のモードを加えた。背景はすべて位相スクランブル風。再認テストは除外に使わない。
//   - 再認テストは8問（出た4・出なかった4。P-019）。実験後の聞き取り5問（1B は Q4・Q5 の2問。P-018）。
//   - 全画面の離脱とタブを隠した回数を試行番号つきで記録し、抜けたら次の試行の前に全画面に戻す（P-013）。
//   - 描画領域（18° × 13.5°）に収まらない軌道は、同じ b で作り直し、作り直した回数を記録する（3.0節「点の軌道」）。
//     軌道の式（stimulus/schultz2013.js）は変えていない。
//   - 1B は副次・条件付き（P-005）。デモでは実行できるようにし、そのことを画面に書いた。
//   第2節に値や文がない細部は DEMO_ASSUMPTION と印を付けた（README.md の表を参照）。
// 前提: jsPsych 8 とプラグイン、demo/stimulus.js（window.Schultz2013）が先に読み込まれていること。
// ES module は使わない（file:// と Cognition.run の両方で動かすため）。

(function () {
'use strict';

const S = window.Schultz2013;
const { ParameterType } = window.jsPsychModule;

// ---- 設定 -------------------------------------------------------------------
const CONFIG = {
  // 3.0節の表「判断（シーンが先、3.3 秒）」：固視 0.3 + シーン 1.0 + 点 3.3 + 空白 0.3 + 応答 + 試行間隔 0.3
  fixationMs: 300,
  sceneOnlyMs: 1000,
  dotSec: 3.3,              // schultz2013.js の PAPER.durationSec と同じ
  dotShortSec: 1.5,         // 1B の短い提示
  blankMs: 300,
  itiMs: 300,
  sceneHoldMs: 2000,        // シーンのみ：シーンのまま 2.0
  respAssumedSec: 1.2,      // 応答の見積もり（3.0節）
  // 3.2.6節（P-016）の 1D の流れ。シーンが先・後とも約8.4 秒。
  //   先：固視 0.3 → シーン 1.0 → シーンの上で点 3.3 → マスク 0.3 → 中立背景 0.7 → 中立背景 1.0 → 空白 0.3
  //   後：固視 0.3 → 中立背景 1.0 → 中立背景の上で点 3.3 → マスク 0.3 → 中立背景 0.7 → シーン 1.0 → 空白 0.3
  d1PreMs: 1000,            // 点の前の 1.0（先はシーン、後は中立背景）
  d1MaskMs: 300,
  d1GapMs: 700,             // マスクの後の中立背景 0.7（点の消失からシーンまで 300 + 700 = 1000 ms）
  d1PostMs: 1000,           // 1.0（先は中立背景、後はシーン）
  d1MaskCellPx: 4,          // DEMO_ASSUMPTION(mask)：マスクは軌道の範囲（外接矩形 ＋ 0.5°）に出す、4 px の格子の動的なノイズ
  d1MaskMarginDeg: 0.5,
  fps: 60,
  // DEMO_ASSUMPTION(px-per-deg): 視距離の推定（virtual chinrest）はまだない。仮に 35 px/deg。
  pxPerDeg: 35,
  // 描画領域 18° × 13.5°（3.0節「点の軌道」）。これに収まらない軌道は作り直す。
  canvasDeg: [18, 13.5],
  regenMaxTries: 200,       // 作り直しの上限（安全のため。b = 0 でも 13.5° 超は約11% なので、まず届かない）
  dotSizeDeg: S.PAPER.dotSizeDeg,
  // DEMO_ASSUMPTION(b-levels): 予備A1 の PSE がまだないので、7水準を 0〜1 の等間隔に仮置きする。
  bLevels: [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1],
  extremeBIndex: [0, 6],    // DEMO_ASSUMPTION(extreme-b): 両端の b = 0・1（予備A1 で決める）
  demo1A_bIndex: [1, 3, 5],         // 1A・1A-N の判断（縮小版）
  demo1C_reproBIndex: [2, 3],
  demo1C_judgeBIndex: [2, 3, 4],
  demo1B_bIndex: [2, 4],
  demo1D_bIndex: [2, 4],
  reproAssumedSec: 8,
  reproStep: 0.02,          // 調整バーの1目盛り（0〜1 を50段階。2026-12-15 に矢印キーから調整バーに変更）
  reproDecideKey: 'Enter',  // 「決める」ボタンのほか、Enter でも決められる
  reproTimeLimitSec: 20,    // P-007
  p007MedianMaxSec: 16, p007TimeoutMaxRate: 0.10, p007SlopeMin: 0.5,
  limitMin: 12, commonMin: 4.0, reproMaxReps: 5,   // 3.2.4節の決定（2026-12-15）で回数を計算するための値
  compStdBIndex: 3, compLevelsIndex: [1, 2, 3, 4, 5], compDemoBcIndex: [2, 4], compRespAssumedSec: 1.2,
  // P-013（3.0節「オンライン特有の統制」）。数値はどれも仮置き（予備A1 の後に研究者が確定）。
  p013MaxEvents: 3,         // 全画面の離脱とタブを隠した回数の合計が3回を超えたら除外
  p013MinHz: 45,            // 点の段階の実効の更新頻度
  p013MaxDotDevMs: 50,      // 点の段階の実測時間のずれ
  p013MaxInvalidRate: 0.20, // 無効の試行が判断試行の 20% を超えたら除外
  recogExcludeAtOrBelow: 4, // 再認 8問中4以下で除外（P-012 の4、P-019。1A-N には使わない）
  grayBg: '#808080',
};

// 判断の応答（P-011、3.0節「判断の応答」）：2キー（F／J）。左右の割り当ては参加者ごとに入れ替える。
// デモでは「参加者」を、教示を始めるたびに1人と数え、そのつど無作為に決める（選択画面で固定もできる）。
const KEY_MAPS = {
  'F-not-J-alive': [{ key: 'f', alive: false, label: '生きていない' }, { key: 'j', alive: true, label: '生きている' }],
  'F-alive-J-not': [{ key: 'f', alive: true, label: '生きている' }, { key: 'j', alive: false, label: '生きていない' }],
};
const respKeys = () => KEY_MAPS[state.keyMap];

const RECOG_KEYS = [  // DEMO_ASSUMPTION(recog-keys)
  { key: 'f', seen: false, label: '出なかった' },
  { key: 'j', seen: true,  label: '出た' },
];
const COMP_KEYS = [   // DEMO_ASSUMPTION(1Cp-keys)
  { key: 'f', higher: false, label: 'ゆったり' },
  { key: 'j', higher: true,  label: 'せわしない' },
];

// ---- 背景の画像（外部の画像は使わず、その場で描く） -----------------------------------
// DEMO_ASSUMPTION(images): 本番は各カテゴリー12枚の写真（3.0節「シーン画像」）。デモは次の仮の画像を使う。
//   落ち葉シーン2枚・ハエシーン2枚：色の違う背景に、乱数で置いた淡い円と地面の帯。
//   位相スクランブル風4枚：平均が灰色の、ぼかした乱数の模様（本物の位相スクランブルではない）。
//   出なかった場面4枚（再認テストだけで使う「別の場面の写真」の代わり）：別の色の背景に淡い円と地面の帯。
// label は利用者が区別するための名前で、終了画面にだけ出す。試行中と再認テストの画像には、既定では文字を描かない。
const IMAGES = {
  leaf1: { cat: 'leaf', label: '落ち葉シーン1（仮）', color: '#8c6a3f', seed: 11 },
  leaf2: { cat: 'leaf', label: '落ち葉シーン2（仮）', color: '#7a5a35', seed: 12 },
  fly1:  { cat: 'fly',  label: 'ハエシーン1（仮）',   color: '#4d6e45', seed: 21 },
  fly2:  { cat: 'fly',  label: 'ハエシーン2（仮）',   color: '#5d7a3a', seed: 22 },
  scr1:  { cat: 'scrambled', label: '位相スクランブル風1（仮）', seed: 31 },
  scr2:  { cat: 'scrambled', label: '位相スクランブル風2（仮）', seed: 32 },
  scr3:  { cat: 'scrambled', label: '位相スクランブル風3（仮）', seed: 33 },
  scr4:  { cat: 'scrambled', label: '位相スクランブル風4（仮）', seed: 34 },
  foil1: { cat: 'foil', label: '出なかった場面1（仮）', color: '#4f6584', seed: 41 },
  foil2: { cat: 'foil', label: '出なかった場面2（仮）', color: '#7a5674', seed: 42 },
  foil3: { cat: 'foil', label: '出なかった場面3（仮）', color: '#3f7676', seed: 43 },
  foil4: { cat: 'foil', label: '出なかった場面4（仮）', color: '#8a7a3c', seed: 44 },
};
const CAT_IMAGES = { leaf: ['leaf1', 'leaf2'], fly: ['fly1', 'fly2'], scrambled: ['scr1', 'scr2', 'scr3', 'scr4'],
                     foil: ['foil1', 'foil2', 'foil3', 'foil4'] };
const CAT_LABEL = { leaf: '落ち葉シーン（仮）', fly: 'ハエシーン（仮）', scrambled: '位相スクランブル風（仮）' };
const CAT_COLOR = { leaf: '#8c6a3f', fly: '#4d6e45', scrambled: '#6b6b6b' };

// 種から同じ乱数列を作る（mulberry32）。
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function canvasSize() {
  return [Math.round(CONFIG.canvasDeg[0] * CONFIG.pxPerDeg), Math.round(CONFIG.canvasDeg[1] * CONFIG.pxPerDeg)];
}
const imageCache = {};
function renderImage(id) {
  if (imageCache[id]) return imageCache[id];
  const [w, h] = canvasSize();
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const im = IMAGES[id];
  const r = rng(im.seed);
  if (im.cat === 'scrambled') {
    // 粗い格子の乱数を引き伸ばして、ぼかした模様にする（平均の明るさは #6b6b6b 付近）。
    const cw = Math.ceil(w / 14), ch = Math.ceil(h / 14);
    const small = document.createElement('canvas');
    small.width = cw; small.height = ch;
    const sg = small.getContext('2d');
    const img = sg.createImageData(cw, ch);
    for (let k = 0; k < cw * ch; k++) {
      const v = Math.max(0, Math.min(255, Math.round(107 + (r() - 0.5) * 70)));
      img.data[4 * k] = v; img.data[4 * k + 1] = v; img.data[4 * k + 2] = v; img.data[4 * k + 3] = 255;
    }
    sg.putImageData(img, 0, 0);
    g.imageSmoothingEnabled = true;
    g.drawImage(small, 0, 0, w, h);
  } else {
    g.fillStyle = im.color;
    g.fillRect(0, 0, w, h);
    for (let k = 0; k < 14; k++) {
      g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.10)';
      g.beginPath();
      g.arc(r() * w, r() * h * 0.85, 20 + r() * 60, 0, 2 * Math.PI);
      g.fill();
    }
    // 横から見た構図（3.0節）の目印として、下側に「地面」の帯を描く。
    g.fillStyle = 'rgba(0,0,0,0.18)';
    g.fillRect(0, h * 0.85, w, h * 0.15);
  }
  imageCache[id] = c;
  return c;
}
function drawBackground(ctx, w, h, bg, showLabel = false) {
  if (bg === 'gray') { ctx.fillStyle = CONFIG.grayBg; ctx.fillRect(0, 0, w, h); return; }
  ctx.drawImage(renderImage(bg), 0, 0, w, h);
  if (showLabel) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '16px sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText(IMAGES[bg].label, 10, 8);
  }
}
const swatch = (color) => `<span style="display:inline-block;width:12px;height:12px;background:${color};vertical-align:middle;margin-right:4px;border:1px solid #333;"></span>`;
const sceneName = (cat) => `${swatch(CAT_COLOR[cat])}${CAT_LABEL[cat]}`;
const imageName = (id) => id ? `${swatch(IMAGES[id].color || '#6b6b6b')}${IMAGES[id].label}` : '-';
function drawFixation(ctx, w, h) {
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  const r = 10;
  ctx.beginPath();
  ctx.moveTo(w / 2 - r, h / 2); ctx.lineTo(w / 2 + r, h / 2);
  ctx.moveTo(w / 2, h / 2 - r); ctx.lineTo(w / 2, h / 2 + r);
  ctx.stroke();
}
// 点の色は黒（2026-12-15 利用者の決定。原典は黒い背景に白い点だが、本実験はシーンと灰色の背景の上に出す）。
function drawDot(ctx, w, h, x, y) {
  const d = Math.max(2, CONFIG.dotSizeDeg * CONFIG.pxPerDeg);
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(w / 2 + x, h / 2 + y, d / 2, 0, 2 * Math.PI);
  ctx.fill();
}
// マスク（1D、P-016）：軌道の外接矩形 ＋ 0.5° の範囲に、フレームごとに変わる白黒の格子のノイズを描く。
function drawMask(ctx, w, h, box) {
  const c = CONFIG.d1MaskCellPx;
  for (let y = box.y0; y < box.y1; y += c) {
    for (let x = box.x0; x < box.x1; x += c) {
      ctx.fillStyle = Math.random() < 0.5 ? '#000' : '#fff';
      ctx.fillRect(x, y, c, c);
    }
  }
}
function trajBox(tr, w, h) {
  let mnx = Infinity, mxx = -Infinity, mny = Infinity, mxy = -Infinity;
  for (let k = 0; k < tr.n; k++) {
    mnx = Math.min(mnx, tr.x[k]); mxx = Math.max(mxx, tr.x[k]);
    mny = Math.min(mny, tr.y[k]); mxy = Math.max(mxy, tr.y[k]);
  }
  const m = CONFIG.d1MaskMarginDeg * CONFIG.pxPerDeg;
  return { x0: Math.max(0, Math.floor(w / 2 + mnx - m)), x1: Math.min(w, Math.ceil(w / 2 + mxx + m)),
           y0: Math.max(0, Math.floor(h / 2 + mny - m)), y1: Math.min(h, Math.ceil(h / 2 + mxy + m)) };
}

// ---- 軌道を作る（描画領域に収まらないものは作り直す。3.0節「点の軌道」） ---------------
// 軌道の式は schultz2013.js のまま。外接矩形の縦が 13.5° を超える（または横が 18° を超える）軌道は捨て、
// 同じ b で、次の種（最初の種から決まる列）で作り直す。使った種と作り直した回数を記録する
// （使った種だけで同じ軌道を作り直せる）。
const nextSeed = (seed0, k) => (seed0 + Math.imul(k, 0x9E3779B9)) >>> 0;
function spanDeg(tr) {
  let mnx = Infinity, mxx = -Infinity, mny = Infinity, mxy = -Infinity;
  for (let k = 0; k < tr.n; k++) {
    mnx = Math.min(mnx, tr.x[k]); mxx = Math.max(mxx, tr.x[k]);
    mny = Math.min(mny, tr.y[k]); mxy = Math.max(mxy, tr.y[k]);
  }
  return { w: (mxx - mnx) / CONFIG.pxPerDeg, h: (mxy - mny) / CONFIG.pxPerDeg };
}
function makeTrajectory(beta, durationSec, seed0) {
  for (let k = 0; k < CONFIG.regenMaxTries; k++) {
    const seed = nextSeed(seed0, k);
    const tr = S.generateTrajectory({ beta, model: 'vector', durationSec, fps: CONFIG.fps, pxPerDeg: CONFIG.pxPerDeg, seed });
    const sp = spanDeg(tr);
    if (sp.h <= CONFIG.canvasDeg[1] && sp.w <= CONFIG.canvasDeg[0]) {
      return { traj: tr, seed, seed_first: seed0, regen: k, height_deg: sp.h, width_deg: sp.w };
    }
  }
  throw new Error('軌道が描画領域に収まらない（作り直しの上限）');
}
window.demoMakeTrajectory = makeTrajectory;   // 確認用

// ---- 試行の表示を1つの canvas と1つの requestAnimationFrame の流れで行うプラグイン -----
// phases: [{ kind: 'fixation'|'scene'|'scene-hold'|'dot'|'mask'|'neutral'|'blank', ms, bg }]
// 点の位置は経過時間から決める（i = floor(経過ms × fps / 1000)）。
class TrialDisplayPlugin {
  constructor(jsPsych) { this.jsPsych = jsPsych; }
  trial(display_element, trial) {
    const [w, h] = canvasSize();
    this.prevBg = document.body.style.background;
    document.body.style.background = CONFIG.grayBg;   // DEMO_ASSUMPTION(surround)
    const setup = trial.setup();
    display_element.innerHTML = `${setup.prompt || ''}<canvas id="demo-canvas" width="${w}" height="${h}" style="display:block;margin:0 auto;"></canvas>`;
    const ctx = display_element.querySelector('#demo-canvas').getContext('2d');
    const phases = setup.phases;
    const traj = setup.trajectory;
    const box = traj ? trajBox(traj, w, h) : null;
    this.info = setup.info;
    const log = [];
    const HALF_FRAME_MS = 500 / CONFIG.fps;
    let pi = 0, phaseStart = null, frames = 0, maxGap = 0, last = null;
    const step = (now) => {
      if (phaseStart === null) { phaseStart = now; frames = 0; }
      if (last !== null) maxGap = Math.max(maxGap, now - last);
      last = now;
      let ph = phases[pi];
      let el = now - phaseStart;
      while (el >= ph.ms - HALF_FRAME_MS) {
        log.push({ kind: ph.kind, planned_ms: ph.ms, measured_ms: Math.round(el), frames, max_frame_gap_ms: Math.round(maxGap) });
        pi += 1;
        if (pi >= phases.length) { this.finish(display_element, log); return; }
        phaseStart = now; frames = 0; el = 0; maxGap = 0; ph = phases[pi];
      }
      drawBackground(ctx, w, h, ph.bg, state.showLabels && ph.bg !== 'gray');
      if (ph.kind === 'fixation') drawFixation(ctx, w, h);
      if (ph.kind === 'dot') {
        const i = Math.min(traj.n - 1, Math.floor(el * CONFIG.fps / 1000));
        drawDot(ctx, w, h, traj.x[i], traj.y[i]);
      }
      if (ph.kind === 'mask') drawMask(ctx, w, h, box);
      frames += 1;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  finish(display_element, log) {
    display_element.innerHTML = '';
    document.body.style.background = this.prevBg;
    this.jsPsych.finishTrial({ phase_log: log, ...this.info });
  }
}
TrialDisplayPlugin.info = {
  name: 'demo-trial-display',
  version: '0.3.0',
  parameters: { setup: { type: ParameterType.FUNCTION, default: undefined } },
  data: { phase_log: { type: ParameterType.COMPLEX } },
};

// ---- 再現課題のプラグイン（1C） ----------------------------------------------------
// DEMO_ASSUMPTION(repro-loop): 比較用の点は 3.3 秒の軌道を新しい種でつないで動き続ける。b を変えたときは同じ種・
//   同じフレームの位置から新しい b の軌道に切り替え、点が跳ばないように位置の差をずらして足す（描画領域から出ないように制限）。
//   新しい種で軌道を作るときも、描画領域に収まらない軌道は作り直す（作り直した回数を合計して記録）。
const clampB = (b) => Math.min(1, Math.max(0, Math.round(b / CONFIG.reproStep) * CONFIG.reproStep));
class ReproductionPlugin {
  constructor(jsPsych) { this.jsPsych = jsPsych; }
  trial(display_element, trial) {
    const [w, h] = canvasSize();
    this.prevBg = document.body.style.background;
    document.body.style.background = CONFIG.grayBg;
    // 調整バー（2026-12-15 利用者の決定）：目盛りや両端の言葉は出さない。左が b = 0、右が b = 1。
    display_element.innerHTML = `<canvas id="repro-canvas" width="${w}" height="${h}" style="display:block;margin:0 auto;"></canvas>
      <div style="color:#000;font-size:18px;margin-top:10px;">${trial.prompt}</div>
      <div style="margin-top:12px;"><input id="repro-slider" type="range" min="0" max="1" step="${CONFIG.reproStep}"
        style="width:${Math.round(w * 0.6)}px;"></div>
      <button id="repro-decide" class="jspsych-btn" style="margin-top:12px;">決める</button>`;
    const ctx = display_element.querySelector('#repro-canvas').getContext('2d');
    const info = trial.setup();
    const margin = 8;
    let regenTotal = 0;
    const newClip = (beta) => { const r = makeTrajectory(beta, CONFIG.dotSec, newSeed()); regenTotal += r.regen; return r; };
    const genSame = (beta, seed) => S.generateTrajectory({ beta, model: 'vector', durationSec: CONFIG.dotSec,
      fps: CONFIG.fps, pxPerDeg: CONFIG.pxPerDeg, seed });
    let b = clampB(info.initial_b);
    const slider = display_element.querySelector('#repro-slider');
    slider.value = String(b);
    let clip = newClip(b);
    let seed = clip.seed, traj = clip.traj;
    let off = { x: 0, y: 0 };
    let clipStart = null, onset = null, i = 0, clips = 0, changes = 0, done = false;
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
      slider.removeEventListener('input', onSlide);
      display_element.innerHTML = '';
      document.body.style.background = this.prevBg;
      this.jsPsych.finishTrial({ ...info, adjusted_b: b, adjust_rt: rt, slider_changes: changes,
                                 clips_shown: clips, b_path: path, timed_out: timedOut,
                                 time_limit_sec: CONFIG.reproTimeLimitSec, repro_regen_total: regenTotal });
    };
    const onSlide = () => {
      if (done || onset === null) { slider.value = String(b); return; }
      const nb = clampB(parseFloat(slider.value));
      if (nb === b) return;
      changes += 1;
      const px = traj.x[i] + off.x, py = traj.y[i] + off.y;
      const nt = genSame(nb, seed);
      off = clampOff(nt, { x: px - nt.x[i], y: py - nt.y[i] });
      traj = nt; b = nb;
      path.push({ t_ms: Math.round(performance.now() - onset), b });
    };
    const onKey = (e) => {
      if (done || onset === null) return;
      if (e.key === CONFIG.reproDecideKey) { e.preventDefault(); finish(false); }
    };
    slider.addEventListener('input', onSlide);
    document.addEventListener('keydown', onKey);
    display_element.querySelector('#repro-decide').addEventListener('click', () => { if (onset !== null) finish(false); });
    const step = (now) => {
      if (done) return;
      if (clipStart === null) { clipStart = now; clips = 1; if (onset === null) onset = now; }
      if (now - onset >= CONFIG.reproTimeLimitSec * 1000) { finish(true); return; }
      i = Math.floor((now - clipStart) * CONFIG.fps / 1000);
      if (i >= traj.n) {
        clip = newClip(b); seed = clip.seed; traj = clip.traj; off = { x: 0, y: 0 };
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
  version: '0.3.0',
  parameters: {
    setup: { type: ParameterType.FUNCTION, default: undefined },
    prompt: { type: ParameterType.HTML_STRING, default: '' },
  },
  data: {
    adjusted_b: { type: ParameterType.FLOAT }, adjust_rt: { type: ParameterType.FLOAT },
    slider_changes: { type: ParameterType.INT }, clips_shown: { type: ParameterType.INT },
    b_path: { type: ParameterType.COMPLEX }, timed_out: { type: ParameterType.BOOL },
  },
};

// ---- 実験の組み立て -----------------------------------------------------------
const jsPsych = initJsPsych({ on_finish: () => {} });
window.demoJsPsych = jsPsych;   // 確認用

// records: 試行ごとの記録（条件・表示・応答）。recogRecords: 再認。debrief: 聞き取り。events: 全画面・タブ（P-013）。
const state = { exp: null, trialList: [], idx: 0, records: [], recogList: [], recogIdx: 0, recogRecords: [],
                debrief: {}, events: [], inTrials: false, trialActive: false, showLabels: false,
                keyMapChoice: 'random', keyMap: 'F-not-J-alive', fsReturns: 0 };
window.demoState = state;       // 確認用

const newSeed = () => (Math.random() * 2 ** 32) >>> 0;
const shuffle = (a) => jsPsych.randomization.shuffle(a);
const randomInitialB = () => clampB(Math.floor(Math.random() * (1 / CONFIG.reproStep + 1)) * CONFIG.reproStep);

// 両端の b の判断（P-010・P-012）。cats の各カテゴリー × b = 0・1。
// DEMO_ASSUMPTION(extreme-demo): 本番は 1A・1A-N・1B・1D で8試行（2シーン × 2端 × 2回）、1C・1C′ で4試行。
//   デモは 1A・1A-N・1B・1D で4試行、1C・1C′ で2試行（b = 0・1 に落ち葉・ハエを無作為に1つずつ）。
function extremeJudgments(cats, extra = {}) {
  const list = [];
  for (const cat of cats) for (const bi of CONFIG.extremeBIndex) {
    list.push({ trial_type: 'judgment', extreme: true, scene: cat, b: CONFIG.bLevels[bi], seed: newSeed(), ...extra });
  }
  return list;
}
function extremeJudgmentsHalf(extra = {}) {
  const scenes = shuffle(['leaf', 'fly']);
  return CONFIG.extremeBIndex.map((bi, k) => ({ trial_type: 'judgment', extreme: true, scene: scenes[k],
    b: CONFIG.bLevels[bi], seed: newSeed(), ...extra }));
}
// 各試行に画像を割り当てる。同じカテゴリーの試行に、そのカテゴリーの画像を無作為な順で順に配り、どの画像も使われるようにする。
// 1D の中立背景（位相スクランブル風）も無作為に割り当てる（中立背景は再認では問わない）。
function assignImages(list) {
  const pools = {};
  for (const t of list) {
    const cat = t.scene;
    if (!pools[cat]) pools[cat] = { imgs: shuffle(CAT_IMAGES[cat]), k: 0 };
    const p = pools[cat];
    t.image = p.imgs[p.k % p.imgs.length];
    p.k += 1;
    if (state.exp === '1D') t.neutral_image = CAT_IMAGES.scrambled[Math.floor(Math.random() * 4)];
  }
  return list;
}

function build1AList() {
  const list = [];
  for (const scene of ['leaf', 'fly']) {
    for (const bi of CONFIG.demo1A_bIndex) list.push({ trial_type: 'judgment', scene, b: CONFIG.bLevels[bi], seed: newSeed() });
    list.push({ trial_type: 'scene-only', scene, b: null, seed: null });
  }
  list.push(...extremeJudgments(['leaf', 'fly']));
  return shuffle(list);
}
// 1A-N（P-015、3.2.2節）：1A と同じ構成で、背景をすべて位相スクランブルにする。
// DEMO_ASSUMPTION(1AN-demo-subset)：本番は 判断 7 b × 8回 = 56、両端 8、背景のみ 6。デモは 判断 3 b × 2回 = 6、両端 2端 × 2回 = 4、背景のみ 2。
function build1ANList() {
  const list = [];
  for (let r = 0; r < 2; r++) {
    for (const bi of CONFIG.demo1A_bIndex) list.push({ trial_type: 'judgment', scene: 'scrambled', b: CONFIG.bLevels[bi], seed: newSeed() });
    list.push({ trial_type: 'scene-only', scene: 'scrambled', b: null, seed: null });
  }
  list.push(...extremeJudgments(['scrambled', 'scrambled']));
  return shuffle(list);
}
function build1BList() {
  const list = [];
  for (const scene of ['leaf', 'fly']) for (const dot_sec of [CONFIG.dotSec, CONFIG.dotShortSec]) for (const bi of CONFIG.demo1B_bIndex) {
    list.push({ trial_type: 'judgment', scene, b: CONFIG.bLevels[bi], dot_sec, seed: newSeed() });
  }
  list.push(...extremeJudgments(['leaf', 'fly'], { dot_sec: CONFIG.dotSec }));   // 両端の b は 3.3 秒（3.2.3節）
  return shuffle(list);
}
function build1CList() {
  const list = [];
  const judgeB = jsPsych.randomization.sampleWithoutReplacement(CONFIG.demo1C_judgeBIndex, 2);
  let jb = 0;
  for (const scene of ['leaf', 'fly']) {
    for (const bi of CONFIG.demo1C_reproBIndex) {
      list.push({ trial_type: 'reproduction', scene, b: CONFIG.bLevels[bi], seed: newSeed(), initial_b: randomInitialB() });
    }
    list.push({ trial_type: 'judgment', scene, b: CONFIG.bLevels[judgeB[jb++]], seed: newSeed() });
  }
  const exScenes = shuffle(['leaf', 'fly']);   // 両端の b の再現（P-007）
  CONFIG.extremeBIndex.forEach((bi, k) => list.push({ trial_type: 'reproduction', extreme: true, scene: exScenes[k],
    b: CONFIG.bLevels[bi], seed: newSeed(), initial_b: randomInitialB() }));
  list.push(...extremeJudgmentsHalf());        // 両端の b の判断（P-012）
  return shuffle(list);
}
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
  list.push(...extremeJudgmentsHalf());
  return shuffle(list);
}
// 1D（P-016・P-017、3.2.6節）：後:先 = 1:1。両端の b は先と後に半分ずつ（各端で、片方のシーンを先、もう片方を後）。
// DEMO_ASSUMPTION(1D-demo-subset)：本番は 後 2シーン × 5 b × 2回 = 20、先 20、両端 8。デモは 後 2シーン × 2 b = 4、先 4、両端 4。
function build1DList() {
  const list = [];
  for (const scene_order of ['scene-after', 'scene-first']) for (const scene of ['leaf', 'fly']) for (const bi of CONFIG.demo1D_bIndex) {
    list.push({ trial_type: 'judgment', scene_order, scene, b: CONFIG.bLevels[bi], seed: newSeed() });
  }
  for (const bi of CONFIG.extremeBIndex) {
    const sc = shuffle(['leaf', 'fly']);
    list.push({ trial_type: 'judgment', extreme: true, scene_order: 'scene-first', scene: sc[0], b: CONFIG.bLevels[bi], seed: newSeed() });
    list.push({ trial_type: 'judgment', extreme: true, scene_order: 'scene-after', scene: sc[1], b: CONFIG.bLevels[bi], seed: newSeed() });
  }
  return shuffle(list);
}
const LIST_BUILDERS = { '1A': build1AList, '1A-N': build1ANList, '1B': build1BList, '1C': build1CList,
                        '1C′': build1CpList, '1D': build1DList };

// 再認テスト（P-019、3.5節）：8問。出た4問（落ち葉2・ハエ2。1A-N では使った位相スクランブル4）と、出なかった4問（別の場面）。
// 「出た」の画像は、この回の試行で実際に使った画像から選ぶ。1D の中立背景は問わない。
function buildRecogList() {
  const usedOf = (cat) => [...new Set(state.trialList.filter(t => t.scene === cat).map(t => t.image))];
  let shown;
  if (state.exp === '1A-N') shown = usedOf('scrambled').slice(0, 4);
  else shown = [...usedOf('leaf').slice(0, 2), ...usedOf('fly').slice(0, 2)];
  if (shown.length !== 4) throw new Error('再認テストの「出た」画像が4枚そろわない');
  return shuffle([...shown.map(id => ({ image: id, shown: true })),
                  ...CAT_IMAGES.foil.map(id => ({ image: id, shown: false }))]);
}

// ---- 実験の一覧（FINAL_PROPOSAL.md 第2節、WORKING_DRAFT.md 3.2節） ----------------------
const EXPERIMENTS = {
  '1A': { title: '1A PSE の移動（主な問い）', question: 'シーンは境界（PSE）を b の単位でどれだけ動かすか',
          trials: '判断56（2シーン × 7 b × 4回）＋ 両端の b 8 ＋ シーンのみ6 = 70試行。約11.2分',
          unique: 'デモでは判断6試行（2シーン × 3 b）、両端の b 4試行、シーンのみ2試行を無作為な順に続け、再認テスト8問と聞き取り5問を行う。' },
  '1A-N': { title: '1A-N 中立の基準（副次・1A の後）', question: 'どちらのシーンが境界を動かしたか（両方向の移動）。1A で移動が見られたときだけ行う',
          trials: '1A と同じ構成で背景をすべて位相スクランブルにする（判断56 ＋ 両端8 ＋ 背景のみ6）。約11.2分',
          unique: 'デモでは判断6試行（3 b × 2回）、両端の b 4試行、背景のみ2試行（背景はすべて位相スクランブル風）を無作為な順に続け、再認テスト8問（除外には使わない）と聞き取り5問を行う。' },
  '1B': { title: '1B σ との関係（副次・条件付き）', question: 'PSE の移動は、提示時間が短いほど大きいか。予備A1 の結果で行うかを決める（P-005）',
          trials: '2シーン × 2提示時間 × 5 b × 4回 = 80 ＋ 両端の b 8（配分はシミュレーションで見直す）。約11.5分',
          unique: 'デモでは判断8試行（2シーン × 3.3 秒・1.5 秒 × 2 b）と両端の b 4試行（3.3 秒）を無作為な順に混ぜ、再認テスト8問と聞き取り2問（Q4・Q5）を行う。1B は行うかどうかが予備A1 の結果しだいの副次の問いで、デモでは手続きを確かめられるように残している。' },
  '1C': { title: '1C 見えの変化（再現）', question: '移動は「どう見えたか」にも現れるか',
          trials: '判断18 ＋ 両端の b の判断4 ＋ 再現（回数は予備A2 の調整時間で決める）＋ 両端の b の再現2。約11.3〜11.6分',
          unique: 'デモでは再現4試行、両端の b の再現2試行、判断2試行、両端の b の判断2試行を無作為な順に混ぜ、判断か再現かは点が消えてから知らせる。再現の調整は1回20秒まで。再認テスト8問と聞き取り5問を行う。' },
  '1C′': { title: '1C′ 見えの変化（比較。1C の代替）', question: '再現の代わりに、2択の比較で「見えた b」を測る（予備A2 の基準に届かなかった場合の代替。P-008）',
          trials: '比較30 ＋ 判断18 ＋ 両端の b の判断4',
          unique: 'デモでは比較4試行、判断2試行、両端の b の判断2試行を無作為な順に混ぜ、判断か比較かは点が消えてから知らせる。比較は「ゆったり／せわしない」の2択（尋ね方 (i)）。両端の b の判断は計画どおり入れた（本番は4、デモは2）。再認テスト8問と聞き取り5問を行う。' },
  '1D': { title: '1D 判断の段階の効果', question: 'シーンを点の後に見せても PSE は動くか',
          trials: 'シーンが後20 ＋ 先20 ＋ 両端の b 8（先4・後4）= 48試行。どちらも約8.4 秒の同じ長さの流れ。約10.7分',
          unique: 'デモではシーンが後4試行、先4試行、両端の b 4試行（先2・後2）を無作為な順に混ぜる。点の後にマスク 0.3 秒が出て、点の消失からシーンまでは 1.0 秒空く。再認テスト8問と聞き取り5問を行う。' },
};
const EXP_KEYS = Object.keys(EXPERIMENTS);

const selectScreen = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => {
    const rows = EXP_KEYS.map(k => {
      const e = EXPERIMENTS[k];
      return `<tr><td style="padding:4px 10px;font-weight:bold;">${e.title}</td><td style="padding:4px 10px;">${e.question}<br><small>${e.trials}</small></td></tr>`;
    }).join('');
    const opt = (v, t) => `<option value="${v}" ${state.keyMapChoice === v ? 'selected' : ''}>${t}</option>`;
    return `<h2>実験1 デモ（最終提案と 2026-12-15 の決定に合わせた版／D-06）</h2>
      <p>確かめたい実験を選んでください。どれも数試行の縮小版で、最後に背景の再認テスト8問と実験後の聞き取りに答えます。
      1A-N は 1A で移動が見られたときだけ 1A の後に行う実験、1B は予備A1 の結果しだいで行う副次の実験、1C′ は 1C の代替です。</p>
      <table style="margin:0 auto;text-align:left;font-size:15px;">${rows}</table>
      <p style="font-size:14px;margin-top:12px;">判断のキーの割り当て（本番は参加者ごとに入れ替える）：
        <select id="key-map">${opt('random', '無作為（本番と同じ）')}${opt('F-not-J-alive', 'F = 生きていない、J = 生きている')}${opt('F-alive-J-not', 'F = 生きている、J = 生きていない')}</select></p>
      <p style="font-size:14px;"><label><input type="checkbox" id="show-labels" ${state.showLabels ? 'checked' : ''}>
        試行中の背景に目印の文字（「落ち葉シーン1（仮）」など）を出す（利用者の確認用。参加者には出さない。再認テストの画像には出さない）</label></p>`;
  },
  on_load: () => {
    const cb = document.getElementById('show-labels');
    if (cb) cb.addEventListener('change', () => { state.showLabels = cb.checked; });
    const km = document.getElementById('key-map');
    if (km) km.addEventListener('change', () => { state.keyMapChoice = km.value; });
  },
  choices: EXP_KEYS,
  button_html: (choice) => `<button class="jspsych-btn" data-exp="${choice}">${choice}</button>`,
  on_finish: (data) => {
    state.exp = EXP_KEYS[data.response];
    // 「参加者」が1人始まるとみなし、キーの割り当てを決める（選択画面で固定していなければ無作為）。
    // 教示の画面がこの割り当てを表示するので、教示より前のここで決める。
    state.keyMap = state.keyMapChoice === 'random' ? shuffle(Object.keys(KEY_MAPS))[0] : state.keyMapChoice;
    data.key_mapping = state.keyMap;
    data.demo_screen = 'select';
    data.experiment = state.exp;
  },
};

// ---- 教示（短縮版）。「葉」「ハエ」という語は使わない ------------------------------------
const keyTable = () => respKeys().map(k =>
  `<tr><td style="padding:2px 12px;font-size:20px;"><b>${k.key.toUpperCase()}</b></td><td style="padding:2px 12px;text-align:left;">${k.label}</td></tr>`).join('');
const judgeText = () => `<p>点が消えたら、<b>点が生きているように見えたかどうか</b>を、次の2つのキーのどちらかで答えてください。</p>
      <table style="margin:0 auto;">${keyTable()}</table>`;
const instructions1C = () => `
      <p>点が消えた後に、次の<b>2つの課題のどちらか</b>が出ます。どちらになるかは、点が消えてから知らせます。</p>
      <p><b>課題「判断」</b>：点が生きているように見えたかどうかを、次の2つのキーのどちらかで答えます。</p>
      <table style="margin:0 auto;">${keyTable()}</table>
      <p><b>課題「再現」</b>：灰色の画面で、別の点が動き続けます。画面の下の調整バーを動かしてこの点の動き方を変えて、さきほど見た点と同じ動きに見えるようにしてください。同じに見えたら「決める」を押します。決めるまでの時間には上限があり、上限を過ぎると、そのときの動きで決まります。</p>`;
const instructions1Cp = () => `
      <p>点が消えた後に、次の<b>2つの課題のどちらか</b>が出ます。どちらになるかは、点が消えてから知らせます。</p>
      <p><b>課題「判断」</b>：点が生きているように見えたかどうかを、次の2つのキーのどちらかで答えます。</p>
      <table style="margin:0 auto;">${keyTable()}</table>
      <p><b>課題「比較」</b>：灰色の画面で、別の点がしばらく動きます。その点の動きが、さきほど見た点と比べて<b>ゆったり</b>していたか、<b>せわしない</b>かを、
      <b>F</b>（ゆったり）か <b>J</b>（せわしない）で答えます。</p>`;
// DEMO_ASSUMPTION(1D-instruction)：背景が点の後に出る試行があること、点の直後にちらつく模様が出ることを先に伝える。
const lead1D = () => `<p>画面の中央に十字が出たら、十字を見てください。続いて黒い点がしばらく動きます。</p>
      <p>背景の写真は、<b>点より先に出て、その上で点が動く</b>ときと、<b>点が模様の背景の上で動いて消えた後に出る</b>ときがあります。
      点が消えた直後には、ちらつく模様が一瞬出ます。どちらの場合も、画面が灰色になってから答えます。</p>`;
const instructions = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: () => `<div style="max-width:720px;margin:0 auto;text-align:left;line-height:1.7;">
      <h3 style="text-align:center;">説明（短縮版）</h3>
      ${state.exp === '1D' ? lead1D() : `<p>画面の中央に十字が出たら、十字を見てください。続いて背景の${state.exp === '1A-N' ? '画像' : '写真'}が出て、その上で黒い点がしばらく動きます。</p>`}
      ${state.exp === '1B' ? '<p>点が動く時間は、試行によって長いときと短いときがあります。</p>' : ''}
      ${state.exp === '1C' ? instructions1C() : state.exp === '1C′' ? instructions1Cp() : judgeText()}
      ${state.exp === '1A' || state.exp === '1A-N' ? '<p>点が出ないこともあります。そのときも、同じ2つのキーのどちらかで答えてください。</p>' : ''}
      <p>背景については、最後にどの背景が出たかを尋ねます。そのあと、いくつかの質問に答えてもらいます。</p>
      <p style="color:#555;font-size:14px;">［デモの注記］選んだ実験：${EXPERIMENTS[state.exp].title}。${EXPERIMENTS[state.exp].unique}
        キーの割り当て：${respKeys().map(k => `${k.key.toUpperCase()} = ${k.label}`).join('、')}。</p>
      <p style="text-align:center;">スペースキーを押すと、全画面に切り替える画面に進みます。</p></div>`,
  choices: [' '],
  data: { demo_screen: 'instructions' },
  on_finish: (data) => {
    data.key_mapping = state.keyMap;
    data.experiment = state.exp;
    state.trialList = assignImages(LIST_BUILDERS[state.exp]());
    state.idx = 0;
    state.records = [];
    state.recogList = buildRecogList();
    state.recogIdx = 0;
    state.recogRecords = [];
    state.debrief = {};
    state.events = [];
    state.fsReturns = 0;
  },
};

const fullscreen = {
  type: jsPsychFullscreen,
  fullscreen_mode: true,
  message: '<p>この実験は全画面で行います。下のボタンを押すと全画面に切り替わります。</p>',
  button_label: '全画面に切り替える',
  data: { demo_screen: 'fullscreen' },
};

// ---- 全画面の離脱とタブの切り替え（P-013、3.0節「オンライン特有の統制」） ---------------------
// fullscreenchange（全画面を抜けた）と visibilitychange（タブが隠れた）を試行番号つきで記録する。
// 固視から応答までの間に起きた試行は無効にする。抜けたら、次の試行の前に全画面に戻すよう求める。
// DEMO_ASSUMPTION(p013-span)：記録するのは本試行の最初から聞き取りの終わりまで。回数の合計は、試行の外で起きたものも含める。
function logEvent(type) {
  if (!state.inTrials) return;
  const rec = { type, trial_no: state.trialActive ? state.idx + 1 : null, during_trial: state.trialActive,
                t_ms: Math.round(performance.now()) };
  state.events.push(rec);
  if (state.trialActive && state.trialList[state.idx]) state.trialList[state.idx].invalid_event = true;
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) logEvent('fullscreen-exit'); });
document.addEventListener('visibilitychange', () => { if (document.hidden) logEvent('tab-hidden'); });
const fullscreenReturn = {
  timeline: [{
    type: jsPsychFullscreen,
    fullscreen_mode: true,
    message: '<p>全画面が解除されました。続けるには、下のボタンで全画面に戻してください。</p>',
    button_label: '全画面に戻す',
    data: { demo_screen: 'fullscreen-return' },
    on_finish: () => { state.fsReturns += 1; },
  }],
  conditional_function: () => !document.fullscreenElement,
};

// ---- 1試行 -------------------------------------------------------------------
let current = null;
const displayTrial = {
  type: TrialDisplayPlugin,
  setup: () => {
    const t = state.trialList[state.idx];
    current = { scene_order: 'scene-first', ...t, trial_no: state.idx + 1,
                dot_sec: t.trial_type === 'scene-only' ? null : (t.dot_sec || CONFIG.dotSec), experiment: state.exp,
                key_mapping: state.keyMap };
    state.trialActive = true;
    let phases, trajectory = null;
    if (current.trial_type !== 'scene-only') {
      const r = makeTrajectory(current.b, current.dot_sec, current.seed);
      trajectory = r.traj;
      Object.assign(current, { seed: r.seed, seed_first: r.seed_first, regen: r.regen,
                               traj_height_deg: r.height_deg, traj_width_deg: r.width_deg,
                               visible_bursts: trajectory.visibleBursts });
    }
    if (current.trial_type === 'scene-only') {
      // 固視 0.3 + シーン 1.0 + シーンのまま 2.0 → 応答（空白は入れない）。
      phases = [
        { kind: 'fixation', ms: CONFIG.fixationMs, bg: 'gray' },
        { kind: 'scene', ms: CONFIG.sceneOnlyMs, bg: current.image },
        { kind: 'scene-hold', ms: CONFIG.sceneHoldMs, bg: current.image },
      ];
    } else if (state.exp === '1D' && current.scene_order === 'scene-after') {
      phases = [
        { kind: 'fixation', ms: CONFIG.fixationMs, bg: 'gray' },
        { kind: 'neutral', ms: CONFIG.d1PreMs, bg: current.neutral_image },
        { kind: 'dot', ms: current.dot_sec * 1000, bg: current.neutral_image },
        { kind: 'mask', ms: CONFIG.d1MaskMs, bg: current.neutral_image },
        { kind: 'neutral', ms: CONFIG.d1GapMs, bg: current.neutral_image },
        { kind: 'scene', ms: CONFIG.d1PostMs, bg: current.image },
        { kind: 'blank', ms: CONFIG.blankMs, bg: 'gray' },
      ];
    } else if (state.exp === '1D') {
      phases = [
        { kind: 'fixation', ms: CONFIG.fixationMs, bg: 'gray' },
        { kind: 'scene', ms: CONFIG.d1PreMs, bg: current.image },
        { kind: 'dot', ms: current.dot_sec * 1000, bg: current.image },
        { kind: 'mask', ms: CONFIG.d1MaskMs, bg: current.neutral_image },
        { kind: 'neutral', ms: CONFIG.d1GapMs, bg: current.neutral_image },
        { kind: 'neutral', ms: CONFIG.d1PostMs, bg: current.neutral_image },
        { kind: 'blank', ms: CONFIG.blankMs, bg: 'gray' },
      ];
    } else {
      // 固視 0.3 + シーン 1.0 + 点 3.3（1B の短い提示は 1.5）+ 空白 0.3 → 応答。1C・1C′ ではここで課題を知らせる。
      phases = [
        { kind: 'fixation', ms: CONFIG.fixationMs, bg: 'gray' },
        { kind: 'scene', ms: CONFIG.sceneOnlyMs, bg: current.image },
        { kind: 'dot', ms: current.dot_sec * 1000, bg: current.image },
        { kind: 'blank', ms: CONFIG.blankMs, bg: 'gray' },
      ];
    }
    return { phases, trajectory, info: { ...current, demo_screen: 'trial-display' } };
  },
  on_finish: (data) => {
    state.records[state.idx] = { ...current, phase_log: data.phase_log };
  },
};
// 試行の記録に応答を足し、無効の印（固視から応答までの全画面の離脱・タブ）を写す。
function closeTrial(extra) {
  const rec = state.records[state.idx];
  Object.assign(rec, extra);
  rec.invalid_event = !!state.trialList[state.idx].invalid_event;
  state.trialActive = false;
}

const cueHtml = (name) => (state.exp === '1C' || state.exp === '1C′') ? `<p style="font-size:24px;font-weight:bold;">課題：${name}</p>` : '';
// シーンのみ（背景のみ）の試行も、判断と同じ問いと同じ2キー（DEMO_ASSUMPTION(scene-only-question)。2026-12-15 に第3節 H で決定）。
const response = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: () => `${cueHtml('判断')}<p style="font-size:20px;">点は生きているように見えましたか。</p><table style="margin:0 auto;">${keyTable()}</table>`,
  choices: () => respKeys().map(k => k.key),
  data: { demo_screen: 'response' },
  on_finish: (data) => {
    const k = respKeys().find(r => r.key === data.response);
    data.alive = k ? k.alive : null;
    Object.assign(data, { trial_type: current.trial_type, trial_no: current.trial_no, scene: current.scene, image: current.image,
                          b: current.b, seed: current.seed, regen: current.regen === undefined ? null : current.regen,
                          experiment: state.exp, scene_order: current.scene_order, dot_sec: current.dot_sec,
                          key_mapping: state.keyMap, extreme: !!current.extreme });
    closeTrial({ alive: data.alive, rt: data.rt, key: data.response });
  },
};
const responseNode = { timeline: [response],
  conditional_function: () => current.trial_type !== 'reproduction' && current.trial_type !== 'comparison' };

// 比較（1C′、P-008 の1）。比較用の点も描画領域に収まらなければ作り直す。
const comparisonDisplay = {
  type: TrialDisplayPlugin,
  setup: () => {
    const r = makeTrajectory(current.b_c, CONFIG.dotSec, current.seed_c);
    Object.assign(current, { seed_c: r.seed, regen_c: r.regen });
    return {
      prompt: `${cueHtml('比較')}<p style="font-size:16px;margin:0 0 6px;">この点の動きを、さきほどの点と比べてください。</p>`,
      phases: [{ kind: 'dot', ms: CONFIG.dotSec * 1000, bg: 'gray' }],
      trajectory: r.traj,
      info: { demo_screen: 'comparison-display', experiment: state.exp, trial_no: current.trial_no,
              b_c: current.b_c, seed_c: r.seed, regen_c: r.regen, visible_bursts_c: r.traj.visibleBursts },
    };
  },
  on_finish: (data) => { state.records[state.idx].comp_phase_log = data.phase_log; },
};
const comparisonResponse = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: () => `${cueHtml('比較')}<p style="font-size:20px;">いまの点の動きは、さきほどの点と比べて、どちらでしたか。</p>
    <p style="font-size:20px;">${COMP_KEYS.map(k => `<b>${k.key.toUpperCase()}</b>：${k.label}`).join('　　')}</p>`,
  choices: COMP_KEYS.map(k => k.key),
  data: { demo_screen: 'comparison' },
  on_finish: (data) => {
    const k = COMP_KEYS.find(r => r.key === data.response);
    Object.assign(data, { trial_type: 'comparison', trial_no: current.trial_no, scene: current.scene, image: current.image,
                          b: current.b, seed: current.seed, b_c: current.b_c, seed_c: current.seed_c, experiment: state.exp,
                          answered_higher: k ? k.higher : null, answer_label: k ? k.label : null });
    closeTrial({ b_c: current.b_c, seed_c: current.seed_c, regen_c: current.regen_c, answered_higher: data.answered_higher,
                 answer_label: data.answer_label, rt: data.rt });
  },
};
const comparisonNode = { timeline: [comparisonDisplay, comparisonResponse],
  conditional_function: () => current.trial_type === 'comparison' };

const reproduction = {
  type: ReproductionPlugin,
  prompt: () => `${cueHtml('再現')}<p>さきほど見た点と同じ動きになるように、調整バーでこの点の動き方を変えてください。同じに見えたら「決める」を押します。</p>`,
  setup: () => ({ initial_b: current.initial_b, trial_type: current.trial_type, trial_no: current.trial_no,
                  scene: current.scene, image: current.image, b: current.b, seed: current.seed, experiment: state.exp,
                  extreme: !!current.extreme, demo_screen: 'reproduction' }),
  on_finish: (data) => {
    closeTrial({ adjusted_b: data.adjusted_b, adjust_rt: data.adjust_rt, timed_out: data.timed_out,
                 slider_changes: data.slider_changes, repro_regen_total: data.repro_regen_total });
  },
};
const reproductionNode = { timeline: [reproduction], conditional_function: () => current.trial_type === 'reproduction' };

const iti = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: `<div style="width:100vw;height:100vh;background:${CONFIG.grayBg};position:fixed;left:0;top:0;"></div>`,
  choices: 'NO_KEYS',
  trial_duration: CONFIG.itiMs,
  data: { demo_screen: 'iti' },
};

const trialsBlockList = {
  timeline: [fullscreenReturn, displayTrial, responseNode, reproductionNode, comparisonNode, iti],
  on_timeline_start: () => { state.inTrials = true; },
  loop_function: () => { state.idx += 1; return state.idx < state.trialList.length; },
};

// ---- 背景の再認テスト（P-019、3.5節） -----------------------------------------------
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
    drawBackground(cv.getContext('2d'), cv.width, cv.height, state.recogList[state.recogIdx].image, false);   // 文字は出さない
  },
  choices: RECOG_KEYS.map(k => k.key),
  data: { demo_screen: 'recog' },
  on_finish: (data) => {
    const item = state.recogList[state.recogIdx];
    const k = RECOG_KEYS.find(r => r.key === data.response);
    const rec = { recog_no: state.recogIdx + 1, image: item.image, shown: item.shown,
                  answered_seen: k ? k.seen : null, correct: k ? k.seen === item.shown : null, rt: data.rt,
                  used_for_exclusion: state.exp !== '1A-N' };
    state.recogRecords.push(rec);
    Object.assign(data, rec, { experiment: state.exp });
  },
};
const recogBlock = {
  timeline: [recogIntro, {
    timeline: [recogTrial],
    loop_function: () => { state.recogIdx += 1; return state.recogIdx < state.recogList.length; },
  }],
};

// ---- 実験後の聞き取り（P-018、3.5節）。1問ずつ別の画面、前に戻れない ------------------------
// DEMO_ASSUMPTION(debrief-required)：自由記述は空欄でも進める（デモで早く確かめるため）。選択式は答えないと進めない。
// DEMO_ASSUMPTION(debrief-q5-notice)：Q5 の前の「どの答えでも謝礼は変わりません…」は、Q5 と同じ画面の上に出す。
const Q4_OPTIONS = [
  { code: 'a', text: '背景の種類によって、点が生きているように見えるかが変わるか' },
  { code: 'b', text: '背景をどれだけ覚えられるか' },
  { code: 'c', text: '点の速さをどれだけ正確に感じ取れるか' },
  { code: 'd', text: '答えの速さが疲れでどう変わるか' },
  { code: 'e', text: '画面の大きさや明るさで見え方が変わるか' },
];
const Q4_LAST = { code: 'f', text: 'わからない' };
const debriefText = (name, prompt) => ({
  type: jsPsychSurveyText,
  questions: [{ prompt, name, rows: 4, columns: 60, required: false }],
  button_label: '次へ',
  data: { demo_screen: 'debrief', question: name },
  on_finish: (data) => { state.debrief[name] = data.response[name]; },
});
let q4Order = [];
const debriefQ4 = {
  type: jsPsychSurveyMultiChoice,
  // jsPsych 8 は関数の引数を on_start より先に評価するので、選択肢の順はここで決める。
  questions: () => {
    q4Order = [...shuffle(Q4_OPTIONS), Q4_LAST];
    return [{ prompt: 'この実験の目的として最も近いと思うものを選んでください。', name: 'Q4',
              options: q4Order.map(o => o.text), required: true }];
  },
  button_label: '次へ',
  data: { demo_screen: 'debrief', question: 'Q4' },
  on_finish: (data) => {
    const o = q4Order.find(x => x.text === data.response.Q4);
    state.debrief.Q4 = o ? o.code : null;
    state.debrief.Q4_order = q4Order.map(x => x.code).join('');
    data.q4_code = state.debrief.Q4;
    data.q4_order = state.debrief.Q4_order;
  },
};
const debriefQ5 = {
  type: jsPsychSurveyMultiChoice,
  preamble: '<p style="font-size:18px;">どの答えでも謝礼は変わりません。正直に答えてください。</p>',
  questions: [{ prompt: '背景によって「生きている」と答えるかどうかを、意図して変えたことはありますか。', name: 'Q5',
                options: ['はい', '少し', 'いいえ'], required: true }],
  button_label: '次へ',
  data: { demo_screen: 'debrief', question: 'Q5' },
  on_finish: (data) => { state.debrief.Q5 = data.response.Q5; },
};
const debriefQ5b = {
  timeline: [{
    type: jsPsychSurveyMultiChoice,
    questions: [{ prompt: 'それに気づいたのはいつごろですか。', name: 'Q5b', options: ['前半', '後半', 'この質問で初めて'], required: true }],
    button_label: '次へ',
    data: { demo_screen: 'debrief', question: 'Q5b' },
    on_finish: (data) => { state.debrief.Q5b = data.response.Q5b; },
  }],
  conditional_function: () => state.debrief.Q5 === 'はい' || state.debrief.Q5 === '少し',
};
const debriefFull = {
  timeline: [
    debriefText('Q1', '点はどんなものの動きに見えましたか。'),
    debriefText('Q2', 'この実験は何を調べていると思いますか。思いつかなければ「わからない」と書いてください。'),
    debriefText('Q3', '「生きている／生きていない」を答えるときに、何か決め方や手がかりにしたものはありましたか。'),
  ],
  conditional_function: () => state.exp !== '1B',   // 1B は Q4・Q5 だけ
};
const debriefBlock = {
  timeline: [debriefFull, debriefQ4, debriefQ5, debriefQ5b],
  on_timeline_finish: () => { state.inTrials = false; },
};

// ---- 終了画面（利用者向け） -------------------------------------------------------
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const median = (a) => {
  if (!a.length) return NaN;
  const v = [...a].sort((x, y) => x - y), m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};
const f1 = (v) => (v === null || v === undefined || isNaN(v)) ? '-' : v.toFixed(1);
const f3 = (v) => (v === null || v === undefined || isNaN(v)) ? '-' : v.toFixed(3);
const sgn = (v) => (v === null || v === undefined || isNaN(v)) ? '-' : (v >= 0 ? '+' : '') + v.toFixed(3);
const fmtAlive = (r) => r.alive === null || r.alive === undefined ? '-' : r.alive ? '生きている' : '生きていない';
const phaseText = (pl) => (pl || []).map(p => `${p.kind} ${p.measured_ms}`).join(' / ');
const typeLabel = (r) => r.trial_type === 'scene-only' ? (r.scene === 'scrambled' ? '背景のみ' : 'シーンのみ')
  : r.trial_type === 'reproduction' ? (r.extreme ? '再現（両端の b）' : '再現')
  : r.trial_type === 'comparison' ? '比較' : r.extreme ? '判断（両端の b）' : '判断';
const orderLabel = { 'scene-after': 'シーンが後', 'scene-first': 'シーンが先' };
const fixedOf = (ds) => (CONFIG.fixationMs + CONFIG.sceneOnlyMs + ds * 1000 + CONFIG.blankMs + CONFIG.itiMs) / 1000;
const d1Fixed = (CONFIG.fixationMs + CONFIG.d1PreMs + CONFIG.dotSec * 1000 + CONFIG.d1MaskMs + CONFIG.d1GapMs
                 + CONFIG.d1PostMs + CONFIG.blankMs + CONFIG.itiMs) / 1000;   // 7.2 秒（応答を除く）

// P-013：点の段階の実効の更新頻度と実測時間のずれ。
function dotCheck(r) {
  const d = (r.phase_log || []).find(p => p.kind === 'dot');
  if (!d) return { hz: NaN, dev: NaN, bad: false };
  const hz = d.measured_ms > 0 ? d.frames / (d.measured_ms / 1000) : NaN;
  const dev = d.measured_ms - d.planned_ms;
  return { hz, dev, bad: hz < CONFIG.p013MinHz || Math.abs(dev) >= CONFIG.p013MaxDotDevMs };
}
const invalidOf = (r) => r.invalid_event || dotCheck(r).bad;

function trialTable(recs) {
  const rows = recs.map(r => {
    const dc = dotCheck(r);
    let answer;
    if (r.trial_type === 'reproduction') answer = `初期 ${f3(r.initial_b)} → 調整後 ${f3(r.adjusted_b)}（${f1(r.adjust_rt / 1000)} 秒${r.timed_out ? '・時間切れ' : ''}）`;
    else if (r.trial_type === 'comparison') answer = `b_c ${f3(r.b_c)}：${r.answer_label || '-'}`;
    else answer = `${fmtAlive(r)}（${Math.round(r.rt)} ms）`;
    return `<tr><td>${r.trial_no}</td><td>${typeLabel(r)}</td>${state.exp === '1D' ? `<td>${orderLabel[r.scene_order]}</td>` : ''}
      ${state.exp === '1B' ? `<td>${r.dot_sec ? r.dot_sec + ' 秒' : '-'}</td>` : ''}
      <td>${imageName(r.image)}${r.neutral_image ? `<br><small>中立：${IMAGES[r.neutral_image].label}</small>` : ''}</td>
      <td>${r.b === null ? '-' : f3(r.b)}</td><td>${answer}</td>
      <td>${r.regen === undefined || r.regen === null ? '-' : r.regen}${r.regen_c ? ` ＋ 比較 ${r.regen_c}` : ''}${r.repro_regen_total ? ` ＋ 再現 ${r.repro_regen_total}` : ''}</td>
      <td>${r.traj_height_deg ? f1(r.traj_height_deg) + '°' : '-'}</td>
      <td>${invalidOf(r) ? '<b style="color:#b00;">無効</b>' : '-'}</td>
      <td style="font-size:11px;">${phaseText(r.phase_log)}${r.comp_phase_log ? ' ／ 比較用の点 ' + phaseText(r.comp_phase_log) : ''}
        ${isNaN(dc.hz) ? '' : `<br>点：${f1(dc.hz)} Hz、ずれ ${dc.dev} ms`}</td></tr>`;
  }).join('');
  return `<table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
    <tr><th>#</th><th>種類</th>${state.exp === '1D' ? '<th>順序</th>' : ''}${state.exp === '1B' ? '<th>提示時間</th>' : ''}<th>背景</th><th>b</th><th>答え</th>
      <th>作り直し</th><th>軌道の縦</th><th>無効</th><th>各段階の実測 ms</th></tr>${rows}</table>`;
}
// 両端の b の判断（P-012）。b = 0 は生きていない、b = 1 は生きている、と仮定した答えとの一致。
function extremeBox(recs) {
  const ex = recs.filter(r => r.extreme && r.trial_type === 'judgment');
  if (!ex.length) return '';
  const ok = ex.filter(r => r.alive === (r.b >= 0.5)).length;
  const ord = (r) => state.exp === '1D' ? (r.scene_order === 'scene-after' ? '・後' : '・先') : '';
  return `<div style="font-size:14px;background:#eaf7ea;padding:8px;margin-top:6px;">
    <b>両端の b の判断</b>：${ex.map(r => `b = ${r.b.toFixed(0)}（${CAT_LABEL[r.scene]}${ord(r)}）→ ${fmtAlive(r)}`).join('、')}。
    仮定した答え（b = 0 は生きていない、b = 1 は生きている）と一致したのは <b>${ok} / ${ex.length}</b>。
    本番は 1A・1A-N・1B・1D で8試行、1C・1C′ で4試行で、正答率で除外を判定する（基準は 3.4節）。両端の b の値（0・1）は仮置きで、予備A1 で決める。</div>`;
}
function recogBox() {
  const rr = state.recogRecords;
  const nOk = rr.filter(r => r.correct).length;
  const rows = rr.map(r => `<tr><td>${r.recog_no}</td><td>${imageName(r.image)}</td><td>${r.shown ? '出た' : '出なかった'}</td>
      <td>${r.answered_seen ? '出た' : '出なかった'}</td><td>${r.correct ? '正' : '誤'}</td></tr>`).join('');
  const rule = state.exp === '1A-N'
    ? '1A-N では再認テストを除外に使わない（2026-12-15 の決定。3.2.2節）。正答率は参考として報告する。'
    : `8問中${CONFIG.recogExcludeAtOrBelow}以下で除外（3.4節）。この回は <b>${nOk <= CONFIG.recogExcludeAtOrBelow ? '除外に当たる' : '除外に当たらない'}</b>。`;
  return `<p style="font-size:13px;margin-top:10px;"><b>背景の再認テスト</b>：${nOk} / ${rr.length} 正解。${rule}
    （画像には目印の文字を出していない。名前と色の見本は利用者向けの表示）</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">
      <tr><th>#</th><th>背景</th><th>実際</th><th>応答</th><th>正誤</th></tr>${rows}</table>`;
}
function p013Box(recs) {
  const nEv = state.events.length;
  const judg = recs.filter(r => r.trial_type !== 'reproduction' && r.trial_type !== 'comparison');
  const nInv = recs.filter(invalidOf).length;
  const evText = state.events.map(e => `${e.type === 'fullscreen-exit' ? '全画面の離脱' : 'タブを隠した'}（${e.trial_no ? '試行' + e.trial_no : '試行の外'}）`).join('、') || 'なし';
  return `<div style="font-size:14px;background:#f2f2f2;padding:8px;margin-top:6px;">
    <b>全画面とタブ（P-013）</b>：${evText}。合計 ${nEv} 回（${CONFIG.p013MaxEvents} 回を超えたら除外。この回は ${nEv > CONFIG.p013MaxEvents ? '<b>除外に当たる</b>' : '除外に当たらない'}）。
    全画面に戻す画面を出した回数 ${state.fsReturns}。<br>
    無効の試行（固視から応答までに離脱・タブ、または点の段階が ${CONFIG.p013MinHz} Hz 未満か予定から ${CONFIG.p013MaxDotDevMs} ms 以上ずれた）：${nInv} / ${recs.length}
    （判断試行の ${Math.round(CONFIG.p013MaxInvalidRate * 100)}% を超えたら除外。判断試行は ${judg.length}）。数値はどれも仮置き。</div>`;
}
function debriefBox() {
  const d = state.debrief;
  const q4 = d.Q4 ? `(${d.Q4}) ${[...Q4_OPTIONS, Q4_LAST].find(o => o.code === d.Q4).text}` : '-';
  const esc = (s) => (s || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]) || '（空欄）';
  const rows = [
    state.exp !== '1B' ? `<tr><td>Q1</td><td>${esc(d.Q1)}</td></tr><tr><td>Q2</td><td>${esc(d.Q2)}</td></tr><tr><td>Q3</td><td>${esc(d.Q3)}</td></tr>` : '',
    `<tr><td>Q4</td><td>${q4}（選択肢の順：${d.Q4_order || '-'}）</td></tr>`,
    `<tr><td>Q5</td><td>${d.Q5 || '-'}${d.Q5b ? `、気づいた時期：${d.Q5b}` : ''}</td></tr>`,
  ].join('');
  return `<p style="font-size:13px;margin-top:10px;"><b>実験後の聞き取り（P-018）</b>${state.exp === '1B' ? '：1B は Q4・Q5 だけ' : ''}。
    気づきの判定（強・弱・なし）は自由記述を2名が独立に判定するので、デモでは行わない。${state.exp === '1A-N' ? '1A-N では Q4 の (a) は意味が変わるが、符号化は 1A と同じにし、感度分析だけに使う。' : ''}</p>
    <table style="font-size:12px;border-collapse:collapse;" border="1" cellpadding="3">${rows}</table>`;
}
const keyMapText = () => `キーの割り当て：${respKeys().map(k => `${k.key.toUpperCase()} = ${k.label}`).join('、')}`;
function commonTail(recs) {
  return `${extremeBox(recs)}${p013Box(recs)}${recogBox()}${debriefBox()}
    <p style="font-size:13px;margin-top:10px;">各試行（作り直し = 描画領域 18° × 13.5° に収まらず作り直した回数。軌道の縦 = 使った軌道の外接矩形の縦）</p>
    ${trialTable(recs)}`;
}
const aliveCell = (rs) => rs.length ? `${rs.filter(r => r.alive).length} / ${rs.length}` : '-';
const rtMean = (rs) => mean(rs.map(r => r.rt / 1000));

function endScreen1A() {
  const recs = state.records;
  const isN = state.exp === '1A-N';
  const jud = recs.filter(r => r.trial_type === 'judgment');
  const rt = rtMean(recs);
  // 本番：判断56 ＋ 両端8（各 5.2 + 応答）＋ シーンのみ6（各 3.3 + 応答。試行間隔なし、3.0節の表）
  const est = (x) => 64 * (fixedOf(CONFIG.dotSec) + x) + 6 * (3.3 + x);
  const cats = isN ? ['scrambled'] : ['leaf', 'fly'];
  const sum = cats.map(c => `<tr><td>${sceneName(c)}</td><td>${aliveCell(jud.filter(r => !r.extreme && r.scene === c))}</td></tr>`).join('');
  return `<div style="max-width:980px;margin:0 auto;text-align:left;">
    <h3>${EXPERIMENTS[state.exp].title}：デモの${recs.length}試行と再認テスト・聞き取りが終わりました</h3>
    <div style="font-size:14px;background:#e8f1ff;padding:8px;">
      ${keyMapText()}。両端の b を除く「生きている」の数 / 試行数：
      <table style="font-size:13px;border-collapse:collapse;margin-top:4px;" border="1" cellpadding="3"><tr><th>背景</th><th>生きている</th></tr>${sum}</table>
      応答時間の平均 ${f1(rt)} 秒（見積もりは約1.2 秒）。この値で本番の本試行（70試行）を見積もると <b>約${isNaN(rt) ? '-' : (est(rt) / 60).toFixed(1)} 分</b>
      （応答を 1.2 秒とした同じ計算では 約${(est(CONFIG.respAssumedSec) / 60).toFixed(1)} 分。推定）。
      ${isN ? '1A-N は 1A で移動が見られたときだけ、1A の後に別の参加者で行う（3.2.2節）。背景のみの試行は、1A のシーンのみの試行の比べる相手として集団の水準で使う。' : ''}</div>
    <p style="font-size:13px;background:#fff4d6;padding:6px;">${isN ? '背景のみ' : 'シーンのみ'}の試行は判断と同じ問い・同じ2キーで答え、点が出ないことは教示で知らせる（2026-12-15 に決定。FINAL_PROPOSAL.md 第3節 H）。
      ［仮置き］b の水準（1/6・3/6・5/6）、両端の b（0・1）、背景の画像は仮置き。</p>
    ${commonTail(recs)}</div>`;
}
function endScreen1B() {
  const recs = state.records;
  const main = recs.filter(r => !r.extreme);
  const durs = [CONFIG.dotSec, CONFIG.dotShortSec];
  const sumRows = durs.map(ds => `<tr><td>${ds} 秒</td>
      ${['leaf', 'fly'].map(sc => `<td>${aliveCell(main.filter(r => r.dot_sec === ds && r.scene === sc))}</td>`).join('')}
      <td>${f1(rtMean(main.filter(r => r.dot_sec === ds)))}</td>
      <td>${f1(mean(main.filter(r => r.dot_sec === ds).map(r => r.visible_bursts)))}</td></tr>`).join('');
  const est = (x) => 48 * (fixedOf(CONFIG.dotSec) + x) + 40 * (fixedOf(CONFIG.dotShortSec) + x);
  const rt = rtMean(recs);
  return `<div style="max-width:980px;margin:0 auto;text-align:left;">
    <h3>${EXPERIMENTS['1B'].title}：デモの${recs.length}試行と再認テスト・聞き取りが終わりました</h3>
    <div style="font-size:14px;background:#e8f1ff;padding:8px;">
      ${keyMapText()}。<b>提示時間ごとの応答</b>（両端の b を除く。試行が少ないので効果の目安にはならない）
      <table style="font-size:13px;border-collapse:collapse;margin-top:4px;" border="1" cellpadding="3">
        <tr><th>提示時間</th><th>${sceneName('leaf')}</th><th>${sceneName('fly')}</th><th>応答時間の平均 s</th><th>表示中の風の回数の平均</th></tr>${sumRows}</table>
      この応答時間で本番の本試行（3.3 秒 40 ＋ 両端8、1.5 秒 40）を見積もると <b>約${isNaN(rt) ? '-' : (est(rt) / 60).toFixed(1)} 分</b>
      （応答を 1.2 秒とした同じ計算では 約${(est(CONFIG.respAssumedSec) / 60).toFixed(1)} 分。推定）。</div>
    <p style="font-size:13px;background:#fff4d6;padding:6px;">1B は副次・条件付き（P-005、3.2.3節）。予備A1 の JND の比と検出力シミュレーションで、行うかを決める。
      ［仮置き］b の水準（2/6・4/6）。3.3 秒と 1.5 秒を同じ並びで混ぜること・教示の「点が動く時間は…」の一文は 2026-12-15 に決定（第3節 H）。</p>
    ${commonTail(recs)}</div>`;
}
function endScreen1C() {
  const recs = state.records;
  const rep = recs.filter(r => r.trial_type === 'reproduction');
  const repMain = rep.filter(r => !r.extreme), repEx = rep.filter(r => r.extreme);
  const jud = recs.filter(r => r.trial_type === 'judgment');
  const adjSec = rep.map(r => r.adjust_rt / 1000);
  const T = median(adjSec), maxAdj = adjSec.length ? Math.max(...adjSec) : NaN;
  const nTo = rep.filter(r => r.timed_out).length, toRate = rep.length ? nTo / rep.length : NaN;
  const xs = rep.map(r => r.b), ys = rep.map(r => r.adjusted_b), mx = mean(xs), my = mean(ys);
  const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  const slope = sxx > 0 ? xs.reduce((a, x, k) => a + (x - mx) * (ys[k] - my), 0) / sxx : NaN;
  const exLo = repEx.find(r => r.b < 0.5), exHi = repEx.find(r => r.b >= 0.5);
  const exDiff = exLo && exHi ? exHi.adjusted_b - exLo.adjusted_b : NaN;
  const judT = isNaN(rtMean(jud)) ? CONFIG.respAssumedSec : rtMean(jud);
  const fixed = fixedOf(CONFIG.dotSec);
  // 3.2.4節の決定（2026-12-15）：再現の回数は、T から「1回の実験が12分に収まる最多」を計算で決める
  // （境界付近の2 b × 2シーンの繰り返しは最大5回、両端の b の再現2試行はどの場合も入れる）。T が16秒を超えたら関門の (a) に届かない。
  // DEMO_ASSUMPTION(p007-plan)：共通部分と聞き取りを約4.0分、判断22試行の応答を1.2秒とする（WORKING_DRAFT 3.2.4節の計算と同じ。本番は予備実験の実測で計算し直す）。
  let plan;
  if (isNaN(T)) plan = null;
  else if (T > CONFIG.p007MedianMaxSec) plan = { nRepro: null, note: '関門の (a) に届かない：1C を二つ（1C-1・1C-2）に分けるか、1C′ に切り替える' };
  else {
    const avail = CONFIG.limitMin * 60 - CONFIG.commonMin * 60 - 22 * (fixed + CONFIG.respAssumedSec);
    const k = Math.min(CONFIG.reproMaxReps, Math.floor((avail / (fixed + T) - 2) / 4));
    plan = k >= 1
      ? { nRepro: 4 * k + 2, note: `2シーン × 2 b × ${k}回 = ${4 * k} ＋ 両端の b の再現 2 = ${4 * k + 2}` }
      : { nRepro: null, note: '12分に収まらない：1C を分けるか、1C′ に切り替える' };
  }
  const est = plan && plan.nRepro ? plan.nRepro * (fixed + T) + 22 * (fixed + judT) : NaN;   // 判断18 ＋ 両端の判断4
  const mark = (ok) => ok === null || isNaN(ok) ? '-' : ok ? '基準内' : '<b style="color:#b00;">基準外</b>';
  const diffBy = (sc) => mean(repMain.filter(r => r.scene === sc).map(r => r.adjusted_b - r.b));
  return `<div style="max-width:980px;margin:0 auto;text-align:left;">
    <h3>${EXPERIMENTS['1C'].title}：デモの${recs.length}試行と再認テスト・聞き取りが終わりました</h3>
    <div style="font-size:14px;background:#e8f1ff;padding:8px;">
      ${keyMapText()}。<b>P-007 の基準と、このデモでの実測</b>（基準の数値は 2026-12-15 に決定。デモは数試行なので目安にしかならない）
      <table style="font-size:13px;border-collapse:collapse;margin-top:4px;" border="1" cellpadding="3">
        <tr><th>項目</th><th>基準</th><th>このデモの実測</th><th></th></tr>
        <tr><td>調整時間の中央値 T</td><td>${CONFIG.p007MedianMaxSec} 秒以下</td><td>${f1(T)} 秒（最大 ${f1(maxAdj)} 秒、${rep.length} 試行）</td><td>${mark(isNaN(T) ? NaN : T <= CONFIG.p007MedianMaxSec)}</td></tr>
        <tr><td>時間切れ（上限 ${CONFIG.reproTimeLimitSec} 秒）の割合</td><td>${Math.round(CONFIG.p007TimeoutMaxRate * 100)}% 以下</td><td>${nTo} / ${rep.length}</td><td>${mark(isNaN(toRate) ? NaN : toRate <= CONFIG.p007TimeoutMaxRate)}</td></tr>
        <tr><td>「調整した b 〜 実際の b」の傾き</td><td>${CONFIG.p007SlopeMin} 以上</td><td>${f3(slope)}（参考）</td><td>${mark(isNaN(slope) ? NaN : slope >= CONFIG.p007SlopeMin)}</td></tr>
        <tr><td>両端の b の再現</td><td>差の下限は予備A2 で決める</td><td>b = 0 → ${exLo ? f3(exLo.adjusted_b) : '-'}、b = 1 → ${exHi ? f3(exHi.adjusted_b) : '-'}、差 ${sgn(exDiff)}</td><td>-</td></tr>
      </table>
      3.2.4節の決め方（12分に収まる最多、両端の再現2を必ず入れる）に T = ${f1(T)} 秒を当てると：<b>${plan ? plan.note : '-'}</b>。判断18 ＋ 両端の判断4（応答 ${f1(judT)} 秒）と合わせた本試行は
      <b>約${isNaN(est) ? '-' : (est / 60).toFixed(1)} 分</b>、共通部分と聞き取り（約${CONFIG.commonMin.toFixed(1)} 分）を足すと <b>約${isNaN(est) ? '-' : (est / 60 + CONFIG.commonMin).toFixed(1)} 分</b>（推定）。調整後の b − 提示した b（両端を除く平均）：${sceneName('leaf')} ${sgn(diffBy('leaf'))}、${sceneName('fly')} ${sgn(diffBy('fly'))}。</div>
    <p style="font-size:13px;background:#fff4d6;padding:6px;">［仮置き］再現の b（2/6・3/6）、判断の b、共通部分と聞き取りの時間（約4.0分）。調整バー（1目盛り 0.02）と黒い点は 2026-12-15 に決定、初期 b・比較用の点のつなぎ方・課題名の知らせ方は第3節 H で決定。</p>
    ${commonTail(recs)}</div>`;
}
function endScreen1Cp() {
  const recs = state.records;
  const comp = recs.filter(r => r.trial_type === 'comparison');
  const jud = recs.filter(r => r.trial_type === 'judgment');
  const mComp = rtMean(comp), mJud = rtMean(jud);
  const compFixed = fixedOf(CONFIG.dotSec) + CONFIG.dotSec;
  const est = (c, j) => 30 * (compFixed + c) + 22 * (fixedOf(CONFIG.dotSec) + j);   // 比較30 ＋ 判断18 ＋ 両端の判断4
  const cell = (sc, bc) => { const c = comp.filter(r => r.scene === sc && Math.abs(r.b_c - bc) < 1e-9); return c.length ? c.map(r => r.answer_label).join('、') : '-'; };
  const bcs = CONFIG.compDemoBcIndex.map(i => CONFIG.bLevels[i]);
  return `<div style="max-width:980px;margin:0 auto;text-align:left;">
    <h3>${EXPERIMENTS['1C′'].title}：デモの${recs.length}試行と再認テスト・聞き取りが終わりました</h3>
    <div style="font-size:14px;background:#e8f1ff;padding:8px;">
      ${keyMapText()}。<b>比較の答え</b>（基準の b = ${f3(CONFIG.bLevels[CONFIG.compStdBIndex])}。「せわしない」を b_c が大きい側とみなす）
      <table style="font-size:13px;border-collapse:collapse;margin-top:4px;" border="1" cellpadding="3">
        <tr><th>シーン</th>${bcs.map(bc => `<th>b_c = ${f3(bc)}</th>`).join('')}</tr>
        ${['leaf', 'fly'].map(sc => `<tr><td>${sceneName(sc)}</td>${bcs.map(bc => `<td>${cell(sc, bc)}</td>`).join('')}</tr>`).join('')}</table>
      比較の応答時間の平均 ${f1(mComp)} 秒、判断 ${f1(mJud)} 秒。この値で本番の本試行（比較30 ＋ 判断18 ＋ 両端の判断4）を見積もると
      <b>約${(est(isNaN(mComp) ? 1.2 : mComp, isNaN(mJud) ? 1.2 : mJud) / 60).toFixed(1)} 分</b>（応答を 1.2 秒とした同じ計算では 約${(est(1.2, 1.2) / 60).toFixed(1)} 分。推定）。</div>
    <p style="font-size:13px;background:#fff4d6;padding:6px;">1C′ は予備A2 の追従の基準に届かなかった場合の 1C の代替（P-008、3.2.5節）。
      尋ね方は (i)「ゆったり／せわしない」（2026-12-15 に第一案に決定。(ii) は代案）。両端の b の判断4試行を入れる（2026-12-15 に決定）。<br>［仮置き］基準の b、b_c の水準（本番は5水準）、キー（F = ゆったり、J = せわしない）。</p>
    ${commonTail(recs)}</div>`;
}
function endScreen1D() {
  const recs = state.records;
  const main = recs.filter(r => !r.extreme);
  const sumRows = ['scene-after', 'scene-first'].map(o => `<tr><td>${orderLabel[o]}</td>
      ${['leaf', 'fly'].map(sc => `<td>${aliveCell(main.filter(r => r.scene_order === o && r.scene === sc))}</td>`).join('')}
      <td>${f1(rtMean(main.filter(r => r.scene_order === o)))}</td></tr>`).join('');
  const rt = rtMean(recs);
  const est = (x) => 48 * (d1Fixed + x);
  return `<div style="max-width:980px;margin:0 auto;text-align:left;">
    <h3>${EXPERIMENTS['1D'].title}：デモの${recs.length}試行と再認テスト・聞き取りが終わりました</h3>
    <div style="font-size:14px;background:#e8f1ff;padding:8px;">
      ${keyMapText()}。<b>シーンの順序ごとの応答</b>（両端の b を除く。試行が少ないので効果の目安にはならない）
      <table style="font-size:13px;border-collapse:collapse;margin-top:4px;" border="1" cellpadding="3">
        <tr><th>順序</th><th>${sceneName('leaf')}</th><th>${sceneName('fly')}</th><th>応答時間の平均 s</th></tr>${sumRows}</table>
      1試行は先・後とも 応答を除いて ${d1Fixed.toFixed(1)} 秒（点の消失からシーンまで ${CONFIG.d1MaskMs + CONFIG.d1GapMs} ms。マスク ${CONFIG.d1MaskMs} ms）。
      この応答時間で本番の本試行（48試行）を見積もると <b>約${isNaN(rt) ? '-' : (est(rt) / 60).toFixed(1)} 分</b>（応答を 1.2 秒とした同じ計算では 約${(est(CONFIG.respAssumedSec) / 60).toFixed(1)} 分。推定）。</div>
    <p style="font-size:13px;background:#fff4d6;padding:6px;">マスクを「刺激の変更」とみなすかは要判断（3.2.6節）。マスクの有無で両端の b の正答が下がらないかを予備A1 か 1D の最初の数名で見る。
      ［仮置き］マスクの形（軌道の外接矩形 ＋ 0.5° に 4 px の白黒の格子をフレームごとに描き直す）、中立背景の画像、b の水準、教示の文。</p>
    ${commonTail(recs)}</div>`;
}
const END_SCREENS = { '1A': endScreen1A, '1A-N': endScreen1A, '1B': endScreen1B, '1C': endScreen1C, '1C′': endScreen1Cp, '1D': endScreen1D };
const endScreen = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => END_SCREENS[state.exp](),
  choices: ['別の実験を選ぶ', '終わる'],
  data: { demo_screen: 'end' },
  on_finish: (data) => {
    data.experiment = state.exp;
    data.key_mapping = state.keyMap;
    data.events = state.events;
    data.debrief = state.debrief;
  },
};

const loop = {
  timeline: [selectScreen, instructions, {
    timeline: [fullscreen],
    conditional_function: () => !document.fullscreenElement,
  }, trialsBlockList, recogBlock, debriefBlock, endScreen],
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
