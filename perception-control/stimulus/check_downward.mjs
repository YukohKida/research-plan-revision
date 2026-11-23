// 軌道の性質を β ごとに要約し、原典の図（README「原典の図との照合」）と比べる。
// 使い方: node perception-control/stimulus/check_downward.mjs [試行数=1000]
import { generateTrajectory } from './schultz2013.js';

const N = Number(process.argv[2] ?? 1000);
const betas = [0, 0.2, 0.4, 0.6, 0.8, 1];
const variants = [
  { name: "本研究の実装（model='vector'、既定）", opts: {} },
  { name: "原典の本文の式をそのまま（model='additive'、Wa=度、global 正規化）", opts: { model: 'additive' } },
  { name: "p5.js デモに近い読み方（additive、Wa=rad、per-trial 正規化）", opts: { model: 'additive', windAngleUnit: 'rad', speedNormalization: 'per-trial' } },
];

const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))); };
const median = a => { const b = [...a].sort((p, q) => p - q); return b[Math.floor(b.length / 2)]; };
const f = (v, d = 2) => v.toFixed(d);

console.log(`各 β ${N} 試行。3.3 s、角度の単位は deg（視角）。\n`);
console.log('- 縦の正味の移動：+ は下向き');
console.log('- 外接矩形：軌道が収まる幅×高さ（Figure 3D では約10°×10°以内）');
console.log('- 風のない時間の下向きの割合：風が吹いていないフレームのうち、下向きに動いている割合');
console.log('- 速さの谷：風のない区間の速さの中央値より 1 deg/s 以上遅くなるフレームがある試行の割合（Figure 1C・D には谷がある）');
for (const v of variants) {
  console.log(`\n### ${v.name}\n`);
  console.log('| β | 表示中の風の回数 | 縦の正味の移動 [deg] | 外接矩形 幅×高さ [deg] | 風のない時間の下向きの割合 | 速さの平均 [deg/s] | 速さの試行内SD | 速さの谷がある試行 |');
  console.log('|---|---|---|---|---|---|---|---|');
  let seed = 1;
  for (const beta of betas) {
    const nb = [], dy = [], w = [], h = [], downCalm = [], spd = [], spdSd = [], dip = [];
    for (let k = 0; k < N; k++) {
      const tr = generateTrajectory({ beta, seed: seed++, ...v.opts });
      nb.push(tr.visibleBursts); dy.push(tr.netDisplacementDeg.y);
      w.push(tr.extentDeg.width); h.push(tr.extentDeg.height);
      const calm = [];
      let c = 0, dc = 0;
      for (let i = 0; i < tr.n; i++) {
        if (tr.Ws[i] === 0) { c++; calm.push(tr.speed[i]); if (Math.cos(tr.direction[i]) > 0) dc++; }
      }
      if (c > 0) downCalm.push(dc / c);
      const s = Array.from(tr.speed);
      spd.push(mean(s)); spdSd.push(sd(s));
      if (calm.length > 0) {
        const base = median(calm);
        dip.push(s.some((x, i) => tr.Ws[i] > 0 && x < base - 1) ? 1 : 0);
      }
    }
    console.log(`| ${beta} | ${f(mean(nb), 1)} | ${f(mean(dy), 1)} ± ${f(sd(dy), 1)} | ${f(mean(w), 1)} × ${f(mean(h), 1)} | ${f(mean(downCalm))} | ${f(mean(spd))} | ${f(mean(spdSd))} | ${f(mean(dip))} |`);
  }
}
