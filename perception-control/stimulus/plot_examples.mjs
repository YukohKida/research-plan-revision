// 例の軌道と、方向・速さの時系列を SVG に描く（原典 Figure 1 と見比べるため）。
// 使い方: node perception-control/stimulus/plot_examples.mjs > perception-control/stimulus/examples.svg
import { generateTrajectory } from './schultz2013.js';

const betas = [0, 0.4, 0.6, 1];
const W = 1000, rowH = 200, H = rowH * betas.length + 40;
const out = [];
out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="sans-serif" font-size="12">`);
out.push(`<rect width="100%" height="100%" fill="#fff"/>`);
out.push(`<text x="10" y="20" font-size="14">本研究の実装（vector）の例。左: 軌道（枠 ±10°）、中: 方向 [rad]（0=真下）、右: 速さ [deg/s]。灰色 = 風</text>`);

betas.forEach((beta, r) => {
  const tr = generateTrajectory({ beta, seed: 42 + r });
  const y0 = 40 + r * rowH;
  // 軌道
  const s = 8, cx = 100, cy = y0 + 80;
  out.push(`<rect x="${cx - 80}" y="${cy - 80}" width="160" height="160" fill="#000"/>`);
  const pts = Array.from(tr.xDeg, (x, i) => `${(cx + x * s).toFixed(1)},${(cy + tr.yDeg[i] * s).toFixed(1)}`).join(' ');
  out.push(`<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="1"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="3" fill="#4af"/>`);
  out.push(`<text x="${cx - 80}" y="${y0 + 178}">β = ${beta}（青 = 始点）</text>`);
  // 時系列
  const plot = (x0, w, series, lo, hi, label) => {
    const h = 150, top = y0 + 5;
    out.push(`<rect x="${x0}" y="${top}" width="${w}" height="${h}" fill="none" stroke="#999"/>`);
    for (let i = 0; i < tr.n; i++) if (tr.Ws[i] > 0) out.push(`<rect x="${(x0 + i / tr.n * w).toFixed(1)}" y="${top}" width="${(w / tr.n + 0.3).toFixed(2)}" height="${h}" fill="#ddd"/>`);
    const p = Array.from(series, (v, i) => `${(x0 + i / tr.n * w).toFixed(1)},${(top + h - (v - lo) / (hi - lo) * h).toFixed(1)}`).join(' ');
    out.push(`<polyline points="${p}" fill="none" stroke="#c33" stroke-width="1.5"/>`);
    out.push(`<text x="${x0}" y="${top + h + 15}">${label}（縦軸 ${lo}〜${hi}、横軸 0〜3.3 s）</text>`);
  };
  plot(220, 370, tr.direction, -10, 10, '方向 [rad]');
  plot(610, 370, tr.speed, 0, 12, '速さ [deg/s]');
});
out.push('</svg>');
console.log(out.join('\n'));
