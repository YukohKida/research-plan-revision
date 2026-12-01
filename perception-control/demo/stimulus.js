// このファイルは自動生成である。直接編集しない。
// 生成元: perception-control/stimulus/schultz2013.js（sha256 先頭16桁: cbf85edc45b8d521）
// 生成方法: node perception-control/demo/build.mjs
// 公開する名前: window.Schultz2013.{PAPER, directionEq, speedEq, makeRng, windSpeedProfile, windDurationSec, generateTrajectory}
(function (global) {
'use strict';
// Schultz & Bülthoff (2013) の単一ドット刺激の軌道生成
//
// 出典: Schultz, J., & Bülthoff, H. H. (2013). Parametric animacy percept evoked by
//   a single moving dot mimicking natural stimuli. Journal of Vision, 13(4):15, 1–19.
//   doi:10.1167/13.4.15
//
// 式と数値は、利用者の Zotero にある2つの版（著者原稿版と掲載版。p.3 Methods「Stimuli」）
// の本文から写した。2つの版で式と数値は一致する。
// 原典に書かれていない部分は ASSUMPTION として印を付け、options で切り替えられるようにした。
// 詳しくは README.md の「原典で確認できたこと／仮定」を参照。
//
// 本文と図だけでは原典の実装を一意に再現できなかった（README「原典の図との照合」）。
// そのため、本研究では model: 'vector'（独自の実装。原典の考え方に沿い、図に近づけた）を既定にする。
// model: 'additive' は本文の式をそのまま読んだ版で、比較のために残す。
//
// jsPsych（ブラウザ）からも Node からも使えるように、描画や DOM には依存しない純粋な関数にしてある。

// ---- 原典に書かれている値（p.3） --------------------------------------------
const PAPER = Object.freeze({
  fps: 60,                        // 画面更新 60 Hz
  durationSec: 3.3,               // 1刺激 3.3 s（実験1の手続き, p.4）
  dotSizeDeg: 0.2,                // 点の大きさ 0.2°
  sine1Hz: 0.3,                   // σ1 の周波数
  sine2Hz: 0.57,                  // σ2 の周波数
  noiseSdRad: 2.77,               // η: 平均0、SD 2.77 rad のガウスノイズ
  noiseSmoothSec: 0.5,            // η: 0.5 s の移動平均で平滑化
  muDegPerSec: 5.9,               // µ = 5.9 deg/s
  windPeakDegPerSec: 11.8,        // Ws: 0.17 s で 11.8 deg/s まで加速
  windAccelSec: 0.17,             // Ws: 加速相
  windDecel1Sec: 0.17,            // Ws: 線形に増える減速（加速の1/10の強さ）
  windDecel1Ratio: 0.1,
  windDecel2Sec: 0.72,            // Ws: 風の前の速さまで一定の減速
  windAngleHalfWidthRad: 1.05,    // Wa: 真上から ±1.05 rad の範囲で無作為
  windBursts: 7,                  // 風は無作為な間隔で7回（重なってよい）
  speedRange: [2.95, 10.33],      // 速さの時系列を [2.95, 10.33] deg/s に正規化
});

// 方向の式（p.3）:
//   Direction = σ1*(β*1.22+0.61) + σ2*(β*1.22+0.61) + η*(β*0.01+0.002) + (Wa*(1.1-β)*π/180)   [rad]
//   0 = 真下。
// 速さの式（p.3）:
//   Speed = µ + Ws*(1.1-β)、[2.95 10.33] に正規化   [deg/s]
function directionEq(beta, s1, s2, eta, wa) {
  return s1 * (beta * 1.22 + 0.61) + s2 * (beta * 1.22 + 0.61)
    + eta * (beta * 0.01 + 0.002) + (wa * (1.1 - beta) * Math.PI / 180);
}
function speedEq(beta, mu, ws) {
  return mu + ws * (1.1 - beta);
}

// ---- 乱数（再現できるように種を指定できる） -----------------------------------
function makeRng(seed = (Math.random() * 2 ** 32) >>> 0) {
  let a = seed >>> 0;
  const uniform = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let spare = null;
  const normal = () => {
    if (spare !== null) { const s = spare; spare = null; return s; }
    let u = 0, v = 0;
    while (u === 0) u = uniform();
    v = uniform();
    const r = Math.sqrt(-2 * Math.log(u));
    spare = r * Math.sin(2 * Math.PI * v);
    return r * Math.cos(2 * Math.PI * v);
  };
  return { uniform, normal, seed };
}

// ---- 風1回分の速さの増分 Ws(τ)。τ は風の開始からの経過秒 ------------------------
// 原典: 0.17 s の間、線形に増える加速で 11.8 deg/s まで → 0.17 s の間、線形に増える減速
//       （加速の1/10の強さ）→ 風の前の速さまで一定の減速（0.72 s）。
// ASSUMPTION(ws-profile): 「1/10の強さ」は減速の最大値＝加速の最大値の1/10と読んだ。
//   第3相の減速度は、0.72 s で増分がちょうど0に戻る値にした（原典の文言を優先）。
function windSpeedProfile(tau, P = PAPER) {
  const T1 = P.windAccelSec, T2 = P.windDecel1Sec, T3 = P.windDecel2Sec, V = P.windPeakDegPerSec;
  if (tau < 0) return 0;
  const aMax = 2 * V / T1;                 // 0→aMax の線形の加速で、T1 後にちょうど V になる
  if (tau < T1) return aMax * tau * tau / (2 * T1);
  const d1 = aMax * P.windDecel1Ratio;
  const t2 = tau - T1;
  const vEnd2 = V - d1 * T2 / 2;
  if (t2 < T2) return V - d1 * t2 * t2 / (2 * T2);
  const t3 = t2 - T2;
  if (t3 < T3) return vEnd2 * (1 - t3 / T3);
  return 0;
}
function windDurationSec(P = PAPER) {
  return P.windAccelSec + P.windDecel1Sec + P.windDecel2Sec;
}

// ---- 中心化した移動平均 ------------------------------------------------------
function movingAverage(raw, win, n, pad) {
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let k = 0; k < win; k++) s += raw[i + pad - Math.floor(win / 2) + k];
    out[i] = s / win;
  }
  return out;
}

/**
 * 1試行分の軌道を生成する。
 * @param {object} o
 * @param {number} o.beta  0（落ち葉）〜 1（ハエ）
 * @param {'vector'|'additive'} [o.model='vector']
 *   'vector'  : 本研究の実装。自力の動き（正弦波＋ノイズの向き、速さ µ）と、風（向き Wa、
 *               大きさ Ws*(1.1-β)）を速度ベクトルとして足す。合成した速さを [2.95, 10.33] に正規化する。
 *   'additive': 原典の本文の式をそのまま使う（方向に Wa の項を足す、速さに Ws の項を足す）。
 * @param {number} [o.durationSec=3.3]
 * @param {number} [o.fps=60]
 * @param {number} [o.pxPerDeg=1]  画素/度。オンラインでは視距離の推定から決める
 * @param {number} [o.seed]
 * @param {number} [o.windSpanSec=10]  ASSUMPTION(wind-onset) 7回の風を散らばらせる時間の長さ
 * @param {'global'|'per-trial'} [o.speedNormalization]  vector の既定は 'per-trial'、additive の既定は 'global'
 * @param {'deg'|'rad'} [o.windAngleUnit='deg']  additive だけで使う。ASSUMPTION(wa-unit)
 * @param {number} [o.sineAmplitude=1]  ASSUMPTION(sine-amp)
 * @param {'bbox'|'start'} [o.center='bbox']  'bbox' は軌道の外接矩形の中心を (0,0) に置く。'start' は始点を (0,0) に置く
 * @returns 各フレームの t, direction[rad], speed[deg/s], x, y（px、画面座標で y は下向きが正）、xDeg, yDeg など
 */
function generateTrajectory(o = {}) {
  const P = PAPER;
  const beta = o.beta;
  if (!(beta >= 0 && beta <= 1)) throw new Error('beta must be in [0, 1]');
  const model = o.model ?? 'vector';
  const fps = o.fps ?? P.fps;
  const durationSec = o.durationSec ?? P.durationSec;
  const pxPerDeg = o.pxPerDeg ?? 1;
  const speedNormalization = o.speedNormalization ?? (model === 'vector' ? 'per-trial' : 'global');
  const windAngleUnit = o.windAngleUnit ?? 'deg';
  const amp = o.sineAmplitude ?? 1;
  const center = o.center ?? 'bbox';
  // ASSUMPTION(wind-onset): 原典は「each run の始めに軌道を計算」「風は無作為な間隔で7回」と書く。
  //   3.3 s に7回入れると、ほぼずっと風が吹き、Figure 1C と合わない。そこで、7回の開始時刻を
  //   windSpanSec の長さに散らばらせ、そのうち [0, durationSec) を表示する。
  //   10 s では、表示中に見える風は平均で約2〜3回になる（Figure 1C では1〜3回）。
  const windSpanSec = o.windSpanSec ?? 10;
  const rng = makeRng(o.seed);
  const n = Math.round(durationSec * fps);
  const dt = 1 / fps;

  // σ1, σ2: 0.3 Hz と 0.57 Hz の正弦波。位相は試行ごとに無作為（原典）。
  // ASSUMPTION(sine-amp): 振幅は原典に書かれていないので 1 とした。Figure 1B（β=1 の方向は約 -3〜4.5 rad）と矛盾しない。
  const ph1 = rng.uniform() * 2 * Math.PI;
  const ph2 = rng.uniform() * 2 * Math.PI;

  // η: SD 2.77 rad のガウスノイズを 0.5 s の移動平均で平滑化（原典）。
  // ASSUMPTION(noise): 1フレームに1標本とし、窓は中心化した。端は前後に余分に生成して埋める。
  const win = Math.round(P.noiseSmoothSec * fps);
  const pad = win;
  const rawNoise = new Float64Array(n + 2 * pad);
  for (let i = 0; i < rawNoise.length; i++) rawNoise[i] = rng.normal() * P.noiseSdRad;
  const eta = movingAverage(rawNoise, win, n, pad);

  // 風: 7回。重なってよい（原典）。向きは真上（π）から ±1.05 rad（原典）。
  // 表示の窓 [0, durationSec) を windSpanSec の中の無作為な位置に置く。
  const wDur = windDurationSec(P);
  const span = Math.max(windSpanSec, durationSec);
  const windowStart = rng.uniform() * (span - durationSec);
  const bursts = [];
  for (let k = 0; k < P.windBursts; k++) {
    const onset = rng.uniform() * span - windowStart;   // 表示の窓を基準にした開始時刻
    const angRad = Math.PI + (rng.uniform() * 2 - 1) * P.windAngleHalfWidthRad;
    bursts.push({ onset, angleRad: angRad });
  }
  bursts.sort((a, b) => a.onset - b.onset);

  const t = new Float64Array(n), direction = new Float64Array(n), speedRaw = new Float64Array(n);
  const Wa = new Float64Array(n), Ws = new Float64Array(n), selfDirection = new Float64Array(n);
  const wSin = beta * 1.22 + 0.61, wEta = beta * 0.01 + 0.002, wWind = 1.1 - beta;
  for (let i = 0; i < n; i++) {
    const ti = i * dt;
    t[i] = ti;
    const s1 = amp * Math.sin(2 * Math.PI * P.sine1Hz * ti + ph1);
    const s2 = amp * Math.sin(2 * Math.PI * P.sine2Hz * ti + ph2);
    const th = s1 * wSin + s2 * wSin + eta[i] * wEta;     // 自力の動きの向き（風の項を除いた原典の式）
    selfDirection[i] = th;
    if (model === 'vector') {
      // 本研究の実装: 風を速度ベクトルとして足す。風が重なったときはベクトルの和。
      let wx = 0, wy = 0, ws = 0;
      for (const b of bursts) {
        const tau = ti - b.onset;
        if (tau >= 0 && tau < wDur) {
          const m = windSpeedProfile(tau, P);
          ws += m;
          wx += m * Math.sin(b.angleRad); wy += m * Math.cos(b.angleRad);
        }
      }
      const vx = P.muDegPerSec * Math.sin(th) + wWind * wx;
      const vy = P.muDegPerSec * Math.cos(th) + wWind * wy;
      Ws[i] = ws; Wa[i] = ws > 0 ? Math.atan2(wx, wy) : 0;
      direction[i] = Math.atan2(vx, vy);
      speedRaw[i] = Math.hypot(vx, vy);
    } else {
      // 原典の本文の式をそのまま使う版。
      // ASSUMPTION(wa-series): Wa は風の間だけその向きを取り、ほかは 0。重なったら後の風の向き。Ws は和。
      // ASSUMPTION(wa-unit): 式の *π/180 に合わせ、Wa は度で入れる（'rad' で切り替え）。
      let ws = 0, wa = 0;
      for (const b of bursts) {
        const tau = ti - b.onset;
        if (tau >= 0 && tau < wDur) {
          ws += windSpeedProfile(tau, P);
          wa = windAngleUnit === 'deg' ? b.angleRad * 180 / Math.PI : b.angleRad;
        }
      }
      Wa[i] = wa; Ws[i] = ws;
      direction[i] = directionEq(beta, s1, s2, eta[i], wa);
      speedRaw[i] = speedEq(beta, P.muDegPerSec, ws);
    }
  }

  // vector では atan2 が ±π で折り返すので、連続になるように 2π の跳びを除く（Figure 1 も 2π を超えて描かれている）。
  if (model === 'vector') {
    for (let i = 1; i < n; i++) {
      let d = direction[i] - direction[i - 1];
      while (d > Math.PI) { direction[i] -= 2 * Math.PI; d -= 2 * Math.PI; }
      while (d < -Math.PI) { direction[i] += 2 * Math.PI; d += 2 * Math.PI; }
    }
  }

  // 速さの正規化: [2.95, 10.33] deg/s（原典）。
  // ASSUMPTION(speed-norm): 方法は書かれていない。
  //   'per-trial': 試行ごとの最小値・最大値で引き伸ばす。Figure 1C・D（どの β でも約3〜11 deg/s に広がる）と合う。
  //                風のない試行で速さが一定なら、範囲の中央の一定値にする。
  //   'global'   : どの β でも同じ線形写像。[µ, µ + 11.8*1.1] → [2.95, 10.33]。範囲外は切り詰める。
  const [lo, hi] = P.speedRange;
  const speed = new Float64Array(n);
  if (speedNormalization === 'per-trial') {
    let mn = Infinity, mx = -Infinity;
    for (const v of speedRaw) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
    for (let i = 0; i < n; i++) speed[i] = mx - mn > 1e-9 ? lo + (speedRaw[i] - mn) / (mx - mn) * (hi - lo) : (lo + hi) / 2;
  } else {
    const rLo = P.muDegPerSec, rHi = P.muDegPerSec + P.windPeakDegPerSec * 1.1;
    for (let i = 0; i < n; i++) speed[i] = Math.min(hi, Math.max(lo, lo + (speedRaw[i] - rLo) / (rHi - rLo) * (hi - lo)));
  }

  // 座標: 速さを方向に従って x, y に分け、時間で積分する（原典）。最後に整数へ丸める（原典）。
  // 0 rad = 真下。画面座標で y は下向きが正: dy = v cos θ、dx = v sin θ。
  // ASSUMPTION(x-sign): 左右の向きは原典に書かれていない。位相が無作為なので左右は対称。
  // ASSUMPTION(start-edge): 始点と画面端の扱いは原典に書かれていない。
  //   center='bbox' では外接矩形の中心を (0,0) に置く（Figure 3F で縦の位置の中央値がどの β でも約0のため）。
  //   画面端の処理はしない。軌道の大きさは呼び出し側で確かめる。
  const xDeg = new Float64Array(n), yDeg = new Float64Array(n);
  let cx = 0, cy = 0;
  for (let i = 0; i < n; i++) {
    xDeg[i] = cx; yDeg[i] = cy;
    cx += speed[i] * Math.sin(direction[i]) * dt;
    cy += speed[i] * Math.cos(direction[i]) * dt;
  }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < n; i++) {
    minX = Math.min(minX, xDeg[i]); maxX = Math.max(maxX, xDeg[i]);
    minY = Math.min(minY, yDeg[i]); maxY = Math.max(maxY, yDeg[i]);
  }
  if (center === 'bbox') {
    const ox = (minX + maxX) / 2, oy = (minY + maxY) / 2;
    for (let i = 0; i < n; i++) { xDeg[i] -= ox; yDeg[i] -= oy; }
  }
  const x = new Int32Array(n), y = new Int32Array(n);
  for (let i = 0; i < n; i++) { x[i] = Math.round(xDeg[i] * pxPerDeg); y[i] = Math.round(yDeg[i] * pxPerDeg); }

  const visibleBursts = bursts.filter(b => b.onset < durationSec && b.onset + wDur > 0).length;
  return { beta, model, fps, n, seed: rng.seed, t, direction, selfDirection, speed, speedRaw, Wa, Ws, eta,
    xDeg, yDeg, x, y, extentDeg: { width: maxX - minX, height: maxY - minY },
    netDisplacementDeg: { x: cx, y: cy }, visibleBursts,
    bursts: bursts.map(b => ({ ...b })),
    options: { model, speedNormalization, windAngleUnit, sineAmplitude: amp, pxPerDeg, durationSec, windSpanSec, center } };
}

global.Schultz2013 = Object.freeze({ PAPER, directionEq, speedEq, makeRng, windSpeedProfile, windDurationSec, generateTrajectory });
})(typeof window !== 'undefined' ? window : globalThis);
