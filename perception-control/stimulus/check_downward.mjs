// 落ち葉らしい動き（b = 0）に下向きの成分があるかを確かめる。
// 使い方: node perception-control/stimulus/check_downward.mjs [試行数=1000]
// 仮定の組み合わせごとに、β ごとの要約を表で出す。
import { generateTrajectory } from './schultz2013.js';

const N = Number(process.argv[2] ?? 1000);
const betas = [0, 0.2, 0.4, 0.6, 0.8, 1];
const variants = [
  { name: '既定（global 正規化, Wa=度）', opts: {} },
  { name: '速さを試行ごとに正規化', opts: { speedNormalization: 'per-trial' } },
  { name: 'Wa を rad のまま式に入れる', opts: { windAngleUnit: 'rad' } },
];

const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))); };
const f = (v, d = 2) => v.toFixed(d);

for (const v of variants) {
  console.log(`\n### ${v.name}（各 β ${N} 試行）\n`);
  console.log('| β | 縦の正味の移動 [deg, +は下] | 横の移動の絶対値 [deg] | 下向きに動くフレームの割合 | 風のないフレームでの下向きの割合 | 平均の速さ [deg/s] | 速さの試行内SD [deg/s] |');
  console.log('|---|---|---|---|---|---|---|');
  let seed = 1;
  for (const beta of betas) {
    const dy = [], dx = [], down = [], downCalm = [], spd = [], spdSd = [];
    for (let k = 0; k < N; k++) {
      const tr = generateTrajectory({ beta, seed: seed++, ...v.opts });
      const last = tr.n - 1;
      dy.push(tr.yDeg[last]); dx.push(Math.abs(tr.xDeg[last]));
      let d = 0, c = 0, dc = 0;
      for (let i = 0; i < tr.n; i++) {
        const isDown = Math.cos(tr.direction[i]) > 0;
        if (isDown) d++;
        if (tr.Ws[i] === 0) { c++; if (isDown) dc++; }
      }
      down.push(d / tr.n); if (c > 0) downCalm.push(dc / c);
      spd.push(mean(Array.from(tr.speed))); spdSd.push(sd(Array.from(tr.speed)));
    }
    console.log(`| ${beta} | ${f(mean(dy))} ± ${f(sd(dy))} | ${f(mean(dx))} | ${f(mean(down))} | ${f(mean(downCalm))} | ${f(mean(spd))} | ${f(mean(spdSd))} |`);
  }
}
