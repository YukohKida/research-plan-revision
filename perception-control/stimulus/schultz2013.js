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
// jsPsych（ブラウザ）からも Node からも使えるように、描画や DOM には依存しない純粋な関数にしてある。

// ---- 原典に書かれている値（p.3） --------------------------------------------
export const PAPER = Object.freeze({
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
export function directionEq(beta, s1, s2, eta, wa) {
  return s1 * (beta * 1.22 + 0.61) + s2 * (beta * 1.22 + 0.61)
    + eta * (beta * 0.01 + 0.002) + (wa * (1.1 - beta) * Math.PI / 180);
}
export function speedEq(beta, mu, ws) {
  return mu + ws * (1.1 - beta);
}

// ---- 乱数（再現できるように種を指定できる） -----------------------------------
export function makeRng(seed = (Math.random() * 2 ** 32) >>> 0) {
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
export function windSpeedProfile(tau, P = PAPER) {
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
export function windDurationSec(P = PAPER) {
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
 * @param {number} [o.durationSec=3.3]
 * @param {number} [o.fps=60]
 * @param {number} [o.pxPerDeg=1]  画素/度。オンラインでは視距離の推定から決める
 * @param {number} [o.seed]
 * @param {'global'|'per-trial'} [o.speedNormalization='global']  ASSUMPTION(speed-norm)
 * @param {'deg'|'rad'} [o.windAngleUnit='deg']  ASSUMPTION(wa-unit)
 * @param {number} [o.sineAmplitude=1]  ASSUMPTION(sine-amp)
 * @returns 各フレームの t, direction[rad], speed[deg/s], x, y（px、画面座標で y は下向きが正、
 *          始点 0,0）、xDeg, yDeg、風の開始時刻
 */
export function generateTrajectory(o = {}) {
  const P = PAPER;
  const beta = o.beta;
  if (!(beta >= 0 && beta <= 1)) throw new Error('beta must be in [0, 1]');
  const fps = o.fps ?? P.fps;
  const durationSec = o.durationSec ?? P.durationSec;
  const pxPerDeg = o.pxPerDeg ?? 1;
  const speedNormalization = o.speedNormalization ?? 'global';
  const windAngleUnit = o.windAngleUnit ?? 'deg';
  const amp = o.sineAmplitude ?? 1;
  const rng = makeRng(o.seed);
  const n = Math.round(durationSec * fps);
  const dt = 1 / fps;

  // σ1, σ2: 0.3 Hz と 0.57 Hz の正弦波。位相は試行ごとに無作為（原典）。
  // ASSUMPTION(sine-amp): 振幅は原典に書かれていないので 1 とした。
  const ph1 = rng.uniform() * 2 * Math.PI;
  const ph2 = rng.uniform() * 2 * Math.PI;

  // η: SD 2.77 rad のガウスノイズを 0.5 s の移動平均で平滑化（原典）。
  // ASSUMPTION(noise): 1フレームに1標本とし、窓は中心化した。端は前後に余分に生成して埋める。
  const win = Math.round(P.noiseSmoothSec * fps);
  const pad = win;
  const rawNoise = new Float64Array(n + 2 * pad);
  for (let i = 0; i < rawNoise.length; i++) rawNoise[i] = rng.normal() * P.noiseSdRad;
  const eta = movingAverage(rawNoise, win, n, pad);

  // 風: 7回、無作為な時刻に始まり、重なってよい（原典）。
  // ASSUMPTION(wind-onset): 開始時刻は [0, durationSec) の一様分布とした。
  // ASSUMPTION(wa-series): Wa は風が吹いている間だけその風の向きを取り、それ以外は 0 とした。
  //   重なったときは、後から始まった風の向きを使う。Ws は重なった分を足し合わせる。
  // ASSUMPTION(wa-unit): Wa の向きは「真上から ±1.05 rad」（原典）。式に *π/180 があるので、
  //   式に入れる Wa は度で表した値と読んだ（真上 = 180°）。'rad' にすると rad のまま入れる。
  const bursts = [];
  for (let k = 0; k < P.windBursts; k++) {
    const onset = rng.uniform() * durationSec;
    const angRad = Math.PI + (rng.uniform() * 2 - 1) * P.windAngleHalfWidthRad;
    bursts.push({ onset, angleRad: angRad });
  }
  bursts.sort((a, b) => a.onset - b.onset);
  const wDur = windDurationSec(P);

  const t = new Float64Array(n), direction = new Float64Array(n), speedRaw = new Float64Array(n);
  const Wa = new Float64Array(n), Ws = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const ti = i * dt;
    t[i] = ti;
    const s1 = amp * Math.sin(2 * Math.PI * P.sine1Hz * ti + ph1);
    const s2 = amp * Math.sin(2 * Math.PI * P.sine2Hz * ti + ph2);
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

  // 速さの正規化: [2.95, 10.33] deg/s（原典）。
  // ASSUMPTION(speed-norm): 方法は書かれていない。
  //   'global'   : どの β でも同じ線形写像。[µ, µ + 11.8*1.1] → [2.95, 10.33]、範囲外は切り詰め。
  //                β=1 で速さの変化が小さいという Figure 1 の記述と合う。
  //   'per-trial': 試行ごとの最小値・最大値で引き伸ばす。β=1 の小さな変化も全範囲に広がる。
  const [lo, hi] = P.speedRange;
  const speed = new Float64Array(n);
  if (speedNormalization === 'per-trial') {
    let mn = Infinity, mx = -Infinity;
    for (const v of speedRaw) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
    for (let i = 0; i < n; i++) speed[i] = mx > mn ? lo + (speedRaw[i] - mn) / (mx - mn) * (hi - lo) : (lo + hi) / 2;
  } else {
    const rLo = P.muDegPerSec, rHi = P.muDegPerSec + P.windPeakDegPerSec * 1.1;
    for (let i = 0; i < n; i++) {
      const v = lo + (speedRaw[i] - rLo) / (rHi - rLo) * (hi - lo);
      speed[i] = Math.min(hi, Math.max(lo, v));
    }
  }

  // 座標: 速さを方向に従って x, y に分け、時間で積分する（原典）。px/フレームで計算し、
  // 最後に整数へ丸める（原典）。
  // 0 rad = 真下。画面座標で y は下向きが正: dy = v cos θ、dx = v sin θ。
  // ASSUMPTION(x-sign): 原典には x の符号の向きが書かれていない。位相が無作為なので左右は対称。
  // ASSUMPTION(start-edge): 始点と画面端の扱いは書かれていない。始点は (0,0)、端の処理はしない。
  const xDeg = new Float64Array(n), yDeg = new Float64Array(n);
  const x = new Int32Array(n), y = new Int32Array(n);
  let cx = 0, cy = 0;
  for (let i = 0; i < n; i++) {
    xDeg[i] = cx; yDeg[i] = cy;
    x[i] = Math.round(cx * pxPerDeg); y[i] = Math.round(cy * pxPerDeg);
    cx += speed[i] * Math.sin(direction[i]) * dt;
    cy += speed[i] * Math.cos(direction[i]) * dt;
  }

  return { beta, fps, n, seed: rng.seed, t, direction, speed, speedRaw, Wa, Ws, eta, xDeg, yDeg, x, y,
    bursts: bursts.map(b => ({ ...b })),
    options: { speedNormalization, windAngleUnit, sineAmplitude: amp, pxPerDeg, durationSec } };
}
