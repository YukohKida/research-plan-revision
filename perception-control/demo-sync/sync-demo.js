// 同期ドットと探索の観察用デモ（perception-control/demo-sync）
// 通常の <script> として読む（file:// でも開けるように）。刺激は ../demo/stimulus.js（window.Schultz2013）を使う。
// データは保存しない。観察と設計の相談のためのデモである。
//
// DEMO_ASSUMPTION(scale): 複数の点を並べるため、どの点の軌道も同じ縮小率で縮める（既定 0.35）。速さも同じ割合で遅くなる。
// DEMO_ASSUMPTION(fit): 縮めた軌道の外接矩形が「マス目の 0.9 倍 − 点の直径」に収まらないときは作り直す（実験計画 3.0節の
//   「はみ出す軌道は作り直す」と同じ考え方）。作り直した回数は右下に出す。
// DEMO_ASSUMPTION(lag): ターゲットの軌道は「提示時間 + 0.5 秒」分を作り、常に後ろの「提示時間」分を見せる。時間をずらした
//   同期では、周りの点が同じ軌道をずれの分だけ前から（遅れて）たどる。どの条件でもターゲットの動きは同じになる。
// DEMO_ASSUMPTION(rot): 回転させた同期は高橋・渡邊 (2015) の semisynchronous にならい、周りの点ごとに 0・90・180・270 度の
//   どれかで回した同じ軌道を使う。
// DEMO_ASSUMPTION(jitter): 「位置をずらす」（既定オン、P-021）では、周りの点ごとにマスの中心から縦横を無作為にずらす。
//   Takahashi & Watanabe (2016, KST) の misaligned synchronous にならい、同じ軌道でも点の並びがマス目にそろわないようにする。
//   ずらす幅は、その点の軌道（縮めた後）と点の直径がマスからはみ出さない範囲で、縦横それぞれ一様乱数で決める。
//   隣の点と重ならないが、軌道が大きいほどずらせる幅は小さくなる。ずらし方は試行ごとに決め、R と S では同じものを使う。
(function () {
'use strict';
const S = window.Schultz2013;
const FPS = 60;
const LAG_MAX_SEC = 0.5;
const $ = (id) => document.getElementById(id);
let ready = false;   // 初期化が終わるまで描画しない

// ---- 設定の読み書き ------------------------------------------------------------
const P = {
  b: 0.5, n: 8, mode: 'sync', lagMs: 100, dur: 3.3, loop: false,
  scale: 0.35, grid: 5, area: 16, dot: 0.3, px: 35,
  compColor: '#7a7a7a', tgtColor: '#000000', bg: '#c9c9c9', showGrid: false, jitter: true,
  // 探索
  pair: 'fly', bFly: 1, bLeaf: 0, setSize: 8, invert: false,
};
function bindRange(id, key, fmt, onChange) {
  const el = $(id), out = $('v' + id.charAt(0).toUpperCase() + id.slice(1));
  const upd = () => { P[key] = parseFloat(el.value); if (out) out.textContent = fmt(P[key]); onChange && onChange(); };
  el.addEventListener('input', upd); upd();
}
function bindSeg(id, key, parse, onChange) {
  const box = $(id);
  box.addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    [...box.children].forEach(c => c.classList.toggle('on', c === btn));
    P[key] = parse(btn.dataset.v); onChange && onChange();
  });
}
const f2 = (v) => v.toFixed(2), f1 = (v) => v.toFixed(1);
bindRange('b', 'b', f2);
bindRange('n', 'n', (v) => `${v} 個`, () => syncPresetButtons());
bindRange('lag', 'lagMs', (v) => `${v} ms`);
bindRange('dur', 'dur', (v) => `${v.toFixed(1)} 秒`, () => syncDurButtons());
bindRange('scale', 'scale', f2, resize);
bindRange('grid', 'grid', (v) => `${v} × ${v}`, () => { $('n').max = P.grid * P.grid - 1; if (P.n > P.grid * P.grid - 1) { $('n').value = P.grid * P.grid - 1; $('n').dispatchEvent(new Event('input')); } resize(); });
bindRange('area', 'area', (v) => `${v}°`, resize);
bindRange('dot', 'dot', f2);
bindRange('px', 'px', (v) => `${v} px`, resize);
bindRange('bFly', 'bFly', f2);
bindRange('bLeaf', 'bLeaf', f2);
bindSeg('mode', 'mode', String, () => { $('lagRow').style.opacity = P.mode === 'lag' ? 1 : 0.45; });
$('lagRow').style.opacity = 0.45;
bindSeg('compColor', 'compColor', String);
bindSeg('tgtColor', 'tgtColor', String);
bindSeg('bgColor', 'bg', String);
bindSeg('pair', 'pair', String);
bindSeg('setSize', 'setSize', (v) => parseInt(v, 10));
$('loop').addEventListener('change', (e) => { P.loop = e.target.checked; });
$('showGrid').addEventListener('change', (e) => { P.showGrid = e.target.checked; });
$('jitter').addEventListener('change', (e) => { P.jitter = e.target.checked; });
$('invert').addEventListener('change', (e) => { P.invert = e.target.checked; });

// 数のプリセット（高橋・渡邊の周りの点の数）
const nPresets = [0, 3, 8, 15, 16, 24];
$('nPresets').innerHTML = nPresets.map(v => `<button data-v="${v}">${v}</button>`).join('');
$('nPresets').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('n').value = b.dataset.v; $('n').dispatchEvent(new Event('input')); });
function syncPresetButtons() { [...$('nPresets').children].forEach(c => c.classList.toggle('on', +c.dataset.v === P.n)); }
$('durPresets').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('dur').value = b.dataset.v; $('dur').dispatchEvent(new Event('input')); });
function syncDurButtons() { [...$('durPresets').children].forEach(c => c.classList.toggle('on', Math.abs(+c.dataset.v - P.dur) < 1e-6)); }
syncPresetButtons(); syncDurButtons();

// ---- 画面 -----------------------------------------------------------------------
const cv = $('cv'), ctx = cv.getContext('2d');
function resize() {
  if (!ready) return;
  const side = Math.round(P.area * P.px);
  cv.width = side; cv.height = side;
  drawIdle();
}
const cellDeg = () => P.area / P.grid;
function cellCenter(idx) {   // 度。画面中心が (0,0)、y は下向きが正
  const g = P.grid, r = Math.floor(idx / g), c = idx % g;
  return [(c - (g - 1) / 2) * cellDeg(), (r - (g - 1) / 2) * cellDeg()];
}
const centerIdx = () => (P.grid * P.grid - 1) / 2;
function toPx(xDeg, yDeg) { return [cv.width / 2 + xDeg * P.px, cv.height / 2 + yDeg * P.px]; }
function clear() {
  ctx.fillStyle = P.bg; ctx.fillRect(0, 0, cv.width, cv.height);
  if (P.showGrid) {
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1;
    for (let k = 0; k <= P.grid; k++) {
      const p = k * cellDeg() * P.px;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, cv.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(cv.width, p); ctx.stroke();
    }
  }
}
function dotAt(xDeg, yDeg, color) {
  const [x, y] = toPx(xDeg, yDeg), r = Math.max(1.5, P.dot * P.px / 2);
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function fixation() {
  const [x, y] = toPx(0, 0), h = 0.3 * P.px;
  ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - h, y); ctx.lineTo(x + h, y); ctx.moveTo(x, y - h); ctx.lineTo(x, y + h); ctx.stroke();
}
function drawIdle(text) {
  clear();
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.font = `${Math.max(13, Math.round(P.px * 0.45))}px system-ui, sans-serif`; ctx.textAlign = 'center';
  ctx.fillText(text || (current === 'sync' ? 'Space で再生' : 'Space で試行を始める'), cv.width / 2, cv.height / 2);
}

// ---- 軌道 -----------------------------------------------------------------------
function randSeed() { return (Math.random() * 2 ** 32) >>> 0; }
// 縮めた軌道がマスに収まるまで作り直す
function fitTrajectory(beta, durSec) {
  const limit = 0.9 * cellDeg() - P.dot;
  let tr = null, tries = 0;
  for (tries = 1; tries <= 300; tries++) {
    tr = S.generateTrajectory({ beta, model: 'vector', durationSec: durSec, fps: FPS, seed: randSeed() });
    if (Math.max(tr.extentDeg.width, tr.extentDeg.height) * P.scale <= limit) return { tr, tries, fit: true };
  }
  return { tr, tries: tries - 1, fit: false };
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---- 同期のデモ --------------------------------------------------------------------
let trial = null;   // { b, dur, target, cells, rots, jit, indep, n, scale, grid, area }
function newSyncTrial() {
  const dur = P.dur;
  const tgt = fitTrajectory(P.b, dur + LAG_MAX_SEC);
  const others = shuffle([...Array(P.grid * P.grid).keys()].filter(i => i !== centerIdx()));
  trial = { b: P.b, dur, target: tgt, cells: others, rots: others.map(() => [0, 1, 2, 3][Math.floor(Math.random() * 4)]),
    jit: others.map(() => [Math.random() * 2 - 1, Math.random() * 2 - 1]),
    indep: [], indepTries: 0, indepUnfit: 0, scale: P.scale, grid: P.grid, area: P.area };
}
function ensureIndep(nNeeded) {
  while (trial.indep.length < nNeeded) {
    const r = fitTrajectory(trial.b, trial.dur + LAG_MAX_SEC);
    trial.indep.push(r.tr); trial.indepTries += r.tries; if (!r.fit) trial.indepUnfit++;
  }
}
function trialStillValid() {
  return trial && trial.b === P.b && trial.dur === P.dur && trial.scale === P.scale && trial.grid === P.grid && trial.area === P.area;
}

let raf = null, current = 'sync', running = false, search = null;
function stopAnim() { if (raf) cancelAnimationFrame(raf); raf = null; running = false; }

function runSync(fresh) {
  stopAnim();
  if (fresh || !trialStillValid()) newSyncTrial();
  const n = Math.min(P.n, P.grid * P.grid - 1);
  if (P.mode === 'indep') ensureIndep(n);
  const T = trial.target.tr, nF = Math.round(trial.dur * FPS), off = Math.round(LAG_MAX_SEC * FPS);
  const lagF = P.mode === 'lag' ? Math.round(P.lagMs * FPS / 1000) : 0;
  const s = trial.scale, mode = P.mode;
  const t0 = performance.now(); let lastT = t0, gaps = [], phase = 'fix';
  running = true;
  const step = (now) => {
    const el = now - t0; gaps.push(now - lastT); lastT = now;
    clear();
    if (el < 300) { fixation(); raf = requestAnimationFrame(step); return; }
    const i = Math.floor((el - 300) * FPS / 1000);
    if (i >= nF) {
      clear(); running = false;
      const fps = 1000 / median(gaps.slice(3));
      showSyncInfo(fps, n, mode);
      if (P.loop && current === 'sync') { setTimeout(() => { if (current === 'sync' && !running) runSync(true); }, 700); }
      return;
    }
    // 周りの点
    for (let k = 0; k < n; k++) {
      const [cx0, cy0] = cellCenter(trial.cells[k]), [jx, jy] = jitterOf(k, mode), cx = cx0 + jx, cy = cy0 + jy;
      let x, y;
      if (mode === 'indep') { const tr = trial.indep[k]; x = tr.xDeg[off + i]; y = tr.yDeg[off + i]; }
      else {
        const j = off + i - lagF; x = T.xDeg[j]; y = T.yDeg[j];
        if (mode === 'rot') { const r = trial.rots[k]; for (let q = 0; q < r; q++) { const t = x; x = -y; y = t; } }
      }
      dotAt(cx + x * s, cy + y * s, P.compColor);
    }
    // ターゲット（中央のマス）
    dotAt(T.xDeg[off + i] * s, T.yDeg[off + i] * s, P.tgtColor);
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}
// 軌道の外接矩形の半分の幅（度、縮める前）。軌道は外接矩形の中心が (0,0) なので、絶対値の最大で求まる
const halfCache = new WeakMap();
function halfExt(tr) {
  let h = halfCache.get(tr);
  if (!h) { let hx = 0, hy = 0; for (let i = 0; i < tr.xDeg.length; i++) { hx = Math.max(hx, Math.abs(tr.xDeg[i])); hy = Math.max(hy, Math.abs(tr.yDeg[i])); } h = [hx, hy]; halfCache.set(tr, h); }
  return h;
}
// k 番目の周りの点のずれ（度）。軌道と点がマスからはみ出さない範囲で、試行ごとに決めた一様乱数を掛ける
function jitterOf(k, mode) {
  if (!P.jitter) return [0, 0];
  const tr = mode === 'indep' ? trial.indep[k] : trial.target.tr;
  let [hx, hy] = halfExt(tr);
  if (mode === 'rot' && trial.rots[k] % 2 === 1) [hx, hy] = [hy, hx];
  const c = cellDeg(), s = trial.scale;
  const jx = Math.max(0, c / 2 - hx * s - P.dot / 2), jy = Math.max(0, c / 2 - hy * s - P.dot / 2);
  return [trial.jit[k][0] * jx, trial.jit[k][1] * jy];
}
function median(a) { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; }
const modeName = { sync: '同期（同じ動き）', indep: '非同期（同じ b で別の動き）', lag: '時間をずらした同期', rot: '回転させた同期' };
function showSyncInfo(fps, n, mode) {
  const T = trial.target.tr, s = trial.scale;
  let sp = 0; const off = Math.round(LAG_MAX_SEC * FPS), nF = Math.round(trial.dur * FPS);
  for (let i = off; i < off + nF; i++) sp += T.speed[i]; sp /= nF;
  $('infoSync').innerHTML = [
    `今の試行：<b>${modeName[mode]}</b>${mode === 'lag' ? `（${P.lagMs} ms）` : ''}、周りの点 <b>${n}</b> 個、b = <b>${trial.b.toFixed(2)}</b>、<b>${trial.dur.toFixed(1)}</b> 秒`,
    `ターゲットの平均の速さ：縮める前 ${sp.toFixed(1)} °/s → 表示 <b>${(sp * s).toFixed(1)} °/s</b>`,
    `マス目 ${cellDeg().toFixed(2)}°。ターゲットの軌道を作った回数 ${trial.target.tries}${trial.target.fit ? '' : '（収まらず、最後の軌道を使用）'}`,
    n > 0 ? (() => { if (!P.jitter) return '周りの点の位置：マスの中心（ずらさない）';
      let m = 0, mx = 0; for (let k = 0; k < n; k++) { const [a, b] = jitterOf(k, mode); const d = Math.hypot(a, b); m += d; mx = Math.max(mx, d); }
      return `周りの点の位置：マスの中心から平均 ${(m / n).toFixed(2)}°、最大 ${mx.toFixed(2)}° ずらした（マス目 ${cellDeg().toFixed(2)}°）`; })() : '',
    mode === 'indep' ? `非同期の周りの点：作った回数の合計 ${trial.indepTries}${trial.indepUnfit ? `、収まらない軌道 ${trial.indepUnfit}` : ''}` : '',
    `画面の更新：約 ${isFinite(fps) ? fps.toFixed(0) : '—'} Hz（軌道は 60 Hz で作っている）`,
  ].filter(Boolean).join('<br>');
}

// ---- 探索のデモ ----------------------------------------------------------------------
const tally = {};   // key -> {hit, miss, fa, cr, rt:[]}
function tallyKey() { return `${P.pair === 'fly' ? 'ハエ in 落ち葉' : '落ち葉 in ハエ'}｜${P.setSize}個${P.invert ? '｜反転' : ''}`; }
function renderTally() {
  const keys = Object.keys(tally);
  if (!keys.length) { $('tally').innerHTML = ''; return; }
  const rows = keys.map(k => {
    const t = tally[k], pres = t.hit + t.miss, abs = t.fa + t.cr;
    const hr = pres ? t.hit / pres : NaN, far = abs ? t.fa / abs : NaN;
    const rt = t.rt.length ? Math.round(median(t.rt)) : '—';
    return `<tr><td>${k}</td><td>${pres ? (hr * 100).toFixed(0) + '%' : '—'}（${t.hit}/${pres}）</td><td>${abs ? (far * 100).toFixed(0) + '%' : '—'}（${t.fa}/${abs}）</td><td>${rt}</td></tr>`;
  });
  $('tally').innerHTML = `<tr><th>条件</th><th>Hit</th><th>FA</th><th>Hit の RT 中央値(ms)</th></tr>` + rows.join('');
}
function runSearch() {
  stopAnim();
  const k = Math.min(P.setSize, P.grid * P.grid);
  const cells = shuffle([...Array(P.grid * P.grid).keys()]).slice(0, k);
  const present = Math.random() < 0.5;
  const bT = P.pair === 'fly' ? P.bFly : P.bLeaf, bD = P.pair === 'fly' ? P.bLeaf : P.bFly;
  const tIdx = present ? Math.floor(Math.random() * k) : -1;
  let tries = 0, unfit = 0;
  const trs = cells.map((_, j) => { const r = fitTrajectory(j === tIdx ? bT : bD, P.dur); tries += r.tries; if (!r.fit) unfit++; return r.tr; });
  const sgn = P.invert ? -1 : 1, s = P.scale, nF = Math.round(P.dur * FPS);
  search = { cells, present, tIdx, trs, key: tallyKey(), t0: 0, answered: false, lastI: 0 };
  const t0 = performance.now(); running = true;
  const drawAt = (i) => { clear(); cells.forEach((c, j) => { const [cx, cy] = cellCenter(c); dotAt(cx + trs[j].xDeg[i] * s, cy + sgn * trs[j].yDeg[i] * s, '#000'); }); };
  const step = (now) => {
    const el = now - t0;
    if (search.answered) return;
    if (el < 500) { clear(); fixation(); raf = requestAnimationFrame(step); return; }
    if (!search.t0) search.t0 = t0 + 500;
    const i = Math.floor((el - 500) * FPS / 1000);
    if (i >= nF) { clear(); $('msg').textContent = '点は消えた。F＝ある／J＝ない で答える。'; running = false; return; }
    search.lastI = i; drawAt(i);
    raf = requestAnimationFrame(step);
  };
  $('msg').textContent = 'F＝ある／J＝ない';
  $('infoSearch').innerHTML = `軌道を作った回数 ${tries}${unfit ? `（収まらない軌道 ${unfit}）` : ''}。ターゲット b = ${bT.toFixed(2)}、ほかの点 b = ${bD.toFixed(2)}${P.invert ? '、上下反転' : ''}`;
  raf = requestAnimationFrame(step);
  search.drawAt = drawAt;
}
function answerSearch(saysPresent) {
  if (!search || search.answered || !search.t0) return;
  search.answered = true; stopAnim();
  const rt = Math.round(performance.now() - search.t0);
  const t = tally[search.key] || (tally[search.key] = { hit: 0, miss: 0, fa: 0, cr: 0, rt: [] });
  let res;
  if (search.present && saysPresent) { t.hit++; t.rt.push(rt); res = '正解（あった）'; }
  else if (search.present && !saysPresent) { t.miss++; res = '見逃し（あった）'; }
  else if (!search.present && saysPresent) { t.fa++; res = '誤り（なかった）'; }
  else { t.cr++; res = '正解（なかった）'; }
  search.drawAt(search.lastI);
  if (search.present) {
    const [cx, cy] = cellCenter(search.cells[search.tIdx]); const [x, y] = toPx(cx, cy);
    ctx.strokeStyle = '#d62728'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, cellDeg() * P.px * 0.48, 0, Math.PI * 2); ctx.stroke();
  }
  $('msg').textContent = `${res}　${rt} ms　（Space で次の試行）`;
  renderTally();
}
$('resetTally').addEventListener('click', () => { for (const k in tally) delete tally[k]; renderTally(); });

// ---- 操作 -------------------------------------------------------------------------
$('play').addEventListener('click', () => runSync(true));
$('replay').addEventListener('click', () => runSync(false));
$('swap').addEventListener('click', swapMode);
$('startSearch').addEventListener('click', runSearch);
function swapMode() {
  const next = P.mode === 'sync' ? 'indep' : 'sync';
  [...$('mode').children].forEach(c => c.classList.toggle('on', c.dataset.v === next));
  P.mode = next; $('lagRow').style.opacity = 0.45;
  runSync(false);
}
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && e.target.type !== 'range') return;
  if (current === 'sync') {
    if (e.code === 'Space') { e.preventDefault(); runSync(true); }
    else if (e.key === 'r' || e.key === 'R') runSync(false);
    else if (e.key === 's' || e.key === 'S') swapMode();
  } else {
    if (e.code === 'Space') { e.preventDefault(); if (!search || search.answered || !running && search.answered) runSearch(); else if (!search) runSearch(); }
    else if (e.key === 'f' || e.key === 'F') answerSearch(true);
    else if (e.key === 'j' || e.key === 'J') answerSearch(false);
  }
});
function setTab(t) {
  stopAnim(); current = t; search = null;
  $('tabSync').classList.toggle('on', t === 'sync'); $('tabSearch').classList.toggle('on', t === 'search');
  $('sideSync').classList.toggle('hidden', t !== 'sync'); $('sideSearch').classList.toggle('hidden', t !== 'search');
  $('msg').textContent = t === 'sync' ? 'Space＝新しい軌道、R＝同じ軌道、S＝同期⇄非同期を入れ替えて同じ軌道' : '';
  drawIdle();
}
$('tabSync').addEventListener('click', () => setTab('sync'));
$('tabSearch').addEventListener('click', () => setTab('search'));
ready = true; resize(); setTab('sync');
})();
