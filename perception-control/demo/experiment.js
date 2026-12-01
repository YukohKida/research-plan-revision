// demo/experiment.js — 実験1（1A〜1D）の手続きを確かめるためのデモ（D-01：骨組み）
//
// 合わせた版: perception-control/docs/05_改訂案_実験計画のオンライン化.md（2026-11-23）。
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
  blankMs: 300,             // 空白 0.3
  itiMs: 300,               // 試行間隔 0.3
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

// 仮のシーン。外部の画像は使わない。ラベルはデモ用の目印で、教示文には出さない。
const SCENES = {
  leaf:    { label: '落ち葉シーン（仮）', color: '#8c6a3f' },
  fly:     { label: 'ハエシーン（仮）',   color: '#4d6e45' },
  neutral: { label: '中立背景（仮）',     color: '#6b6b6b' },
};

// 05 §3.2 の表。unique は各実験に固有の試行（D-02〜D-04 で作る）。
const EXPERIMENTS = {
  '1A': { title: '1A PSE の移動',        question: 'シーンは境界（PSE）を b の単位でどれだけ動かすか',
          trials: '判断 56 試行（2シーン × 7 b × 4回、3.3 秒）＋ シーンのみ 6 試行',
          unique: '「シーンのみ」の試行と、最後の背景の再認テストは D-02 で追加する。' },
  '1B': { title: '1B σ との関係',        question: 'PSE の移動は、提示時間が短いほど大きいか',
          trials: '判断 80 試行（2シーン × 2提示時間 × 5 b × 4回）',
          unique: 'この実験に固有の試行（提示時間 3.3 秒と 1.5 秒の混在）は今後追加予定（D-04）。' },
  '1C': { title: '1C 見えの変化',        question: '移動は「どう見えたか」にも現れるか',
          trials: '再現 24 試行 ＋ 判断 18 試行を無作為に混ぜる',
          unique: 'この実験に固有の試行（課題の事後指定と再現課題）は今後追加予定（D-03）。' },
  '1D': { title: '1D 判断の段階の効果',  question: 'シーンを点の後に見せても PSE は動くか',
          trials: 'シーンが後 40 試行 ＋ シーンが先 20 試行を無作為に混ぜる',
          unique: 'この実験に固有の試行（シーンが後）は今後追加予定（D-04）。' },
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
// setup() が返す phases: [{ kind: 'fixation'|'scene'|'dot'|'blank', ms, bg }]
//   fixation: 灰色の背景に十字。scene: 背景だけ。dot: 背景の上で点が動く。blank: 灰色の背景だけ。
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
  version: '0.1.0',
  parameters: {
    // () => ({ phases, trajectory, info })。phases: [{ kind, ms, bg }]
    setup: { type: ParameterType.FUNCTION, default: undefined },
  },
  data: {
    phase_log: { type: ParameterType.COMPLEX },
  },
};

// ---- 実験の組み立て -----------------------------------------------------------
const jsPsych = initJsPsych({
  on_finish: () => {},
});
window.demoJsPsych = jsPsych;   // 確認用（Playwright から状態を読むため）

const state = { exp: null };

const selectScreen = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => {
    const rows = Object.keys(EXPERIMENTS).map(k => {
      const e = EXPERIMENTS[k];
      return `<tr><td style="padding:4px 10px;font-weight:bold;">${e.title}</td><td style="padding:4px 10px;">${e.question}<br><small>${e.trials}</small></td></tr>`;
    }).join('');
    return `<h2>実験1 デモ（改訂案 05 に準拠／D-01：骨組み）</h2>
      <p>確かめたい実験を選んでください。どの実験でも、短い教示と全画面への切り替えのあと、代表的な1試行を体験できます。</p>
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
const instructions = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: () => `<div style="max-width:720px;margin:0 auto;text-align:left;line-height:1.7;">
      <h3 style="text-align:center;">説明（短縮版）</h3>
      <p>画面の中央に十字が出たら、十字を見てください。続いて背景の写真が出て、その上で白い点がしばらく動きます。</p>
      <p>点が消えたら、<b>点が生きているように見えたかどうか</b>と、その答えにどのくらい確信があるかを、次の4つのキーのどれか一つで答えてください。</p>
      <table style="margin:0 auto;">${keyTable()}</table>
      <p>背景については、最後にどの背景が出たかを尋ねます。</p>
      <p style="color:#555;font-size:14px;">［デモの注記］選んだ実験：${EXPERIMENTS[state.exp].title}。${EXPERIMENTS[state.exp].unique}</p>
      <p style="text-align:center;">スペースキーを押すと、全画面に切り替える画面に進みます。</p></div>`,
  choices: [' '],
  data: { demo_screen: 'instructions' },
};

const fullscreen = {
  type: jsPsychFullscreen,
  fullscreen_mode: true,
  message: '<p>この実験は全画面で行います。下のボタンを押すと全画面に切り替わります。</p>',
  button_label: '全画面に切り替える',
  data: { demo_screen: 'fullscreen' },
};

// 代表的な1試行（シーンが先、3.3 秒、判断）。05 §2 の1行目の流れ。
function makeTrialInfo() {
  const scene = jsPsych.randomization.sampleWithoutReplacement(['leaf', 'fly'], 1)[0];
  const b = jsPsych.randomization.sampleWithoutReplacement(CONFIG.bLevels, 1)[0];
  const seed = (Math.random() * 2 ** 32) >>> 0;   // 種をデータに保存し、あとで同じ軌道を作れるようにする（05 §3.2）
  return { scene, b, seed, scene_order: 'scene-first', dot_sec: CONFIG.dotSec, experiment: state.exp };
}
let current = null;
const displayTrial = {
  type: TrialDisplayPlugin,
  // setup は試行の開始時にプラグインが1回だけ呼ぶ。条件、軌道、段階をまとめて決める。
  setup: () => {
    current = makeTrialInfo();
    return {
      phases: [
        { kind: 'fixation', ms: CONFIG.fixationMs, bg: 'gray' },
        { kind: 'scene', ms: CONFIG.sceneOnlyMs, bg: current.scene },
        { kind: 'dot', ms: CONFIG.dotSec * 1000, bg: current.scene },
        { kind: 'blank', ms: CONFIG.blankMs, bg: 'gray' },
      ],
      trajectory: S.generateTrajectory({
        beta: current.b, model: 'vector', durationSec: CONFIG.dotSec, fps: CONFIG.fps,
        pxPerDeg: CONFIG.pxPerDeg, seed: current.seed,
      }),
      info: { ...current, demo_screen: 'trial-display' },
    };
  },
};

const response = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: () => `<p style="font-size:20px;">点は生きているように見えましたか。</p><table style="margin:0 auto;">${keyTable()}</table>`,
  choices: RESPONSE_KEYS.map(k => k.key),
  data: { demo_screen: 'response' },
  on_finish: (data) => {
    const k = RESPONSE_KEYS.find(r => r.key === data.response);
    data.alive = k ? k.alive : null;
    data.confidence = k ? k.conf : null;
    Object.assign(data, { scene: current.scene, b: current.b, seed: current.seed, experiment: state.exp });
  },
};

const iti = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: `<div style="width:100vw;height:100vh;background:${CONFIG.grayBg};position:fixed;left:0;top:0;"></div>`,
  choices: 'NO_KEYS',
  trial_duration: CONFIG.itiMs,
  data: { demo_screen: 'iti' },
};

const endScreen = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () => {
    const last = jsPsych.data.get().filter({ demo_screen: 'response' }).last(1).values()[0] || {};
    const disp = jsPsych.data.get().filter({ demo_screen: 'trial-display' }).last(1).values()[0] || {};
    const phaseRows = (disp.phase_log || []).map(p =>
      `<tr><td>${p.kind}</td><td>${p.planned_ms}</td><td>${p.measured_ms}</td><td>${p.frames}</td></tr>`).join('');
    return `<div style="max-width:720px;margin:0 auto;text-align:left;">
      <h3>${EXPERIMENTS[state.exp].title}：代表的な1試行が終わりました</h3>
      <p>${EXPERIMENTS[state.exp].unique}</p>
      <p style="font-size:14px;">［確認用］シーン：${SCENES[last.scene] ? SCENES[last.scene].label : '-'}、b = ${last.b !== undefined ? last.b.toFixed(3) : '-'}、
        応答：${last.alive === null || last.alive === undefined ? '-' : (last.alive ? '生きている' : '生きていない')}（確信：${last.confidence === 'high' ? '高い' : last.confidence === 'low' ? '低い' : '-'}）、
        応答時間 ${last.rt !== undefined ? Math.round(last.rt) : '-'} ms、乱数の種 ${last.seed}</p>
      <table style="font-size:13px;border-collapse:collapse;" border="1" cellpadding="3">
        <tr><th>段階</th><th>予定 ms</th><th>実測 ms</th><th>描画フレーム数</th></tr>${phaseRows}</table></div>`;
  },
  choices: ['別の実験を選ぶ', '終わる'],
  data: { demo_screen: 'end' },
};

const loop = {
  timeline: [selectScreen, instructions, {
    timeline: [fullscreen],
    conditional_function: () => !document.fullscreenElement,
  }, displayTrial, response, iti, endScreen],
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
