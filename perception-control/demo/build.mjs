// demo/build.mjs
//
// stimulus/schultz2013.js（ES module）から、file:// でも Cognition.run でも
// 通常の <script> で読み込める demo/stimulus.js を作る。
//
// やること:
//   1. schultz2013.js を読む（このファイルは変更しない）。
//   2. 行頭の `export ` を外し、公開していた名前を集める。
//   3. 全体を IIFE で包み、公開していた名前を window.Schultz2013 に載せる。
//   4. Node の vm で生成物を実行し、元の module と同じ種で同じ軌道になることを確かめる。
//
// 使い方（リポジトリのどこからでも）:
//   node perception-control/demo/build.mjs
//
// schultz2013.js を更新したら、必ずこのスクリプトを実行し直して stimulus.js を作り直す。

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const srcPath = join(here, '..', 'stimulus', 'schultz2013.js');
const outPath = join(here, 'stimulus.js');

const src = readFileSync(srcPath, 'utf8');

// `export default` や `export { ... }` が増えたら、この単純な変換では足りないので止める。
if (/^\s*export\s+(default|\{|\*)/m.test(src)) {
  throw new Error('schultz2013.js に export default / export { } / export * がある。build.mjs の変換を見直すこと。');
}

const names = [];
const body = src.replace(/^export\s+(const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)/gm, (_m, kind, name) => {
  names.push(name);
  return `${kind} ${name}`;
});
if (/^\s*export\b/m.test(body)) throw new Error('変換されずに残った export がある。');
if (names.length === 0) throw new Error('export が見つからない。');

const hash = createHash('sha256').update(src).digest('hex').slice(0, 16);
const out = `// このファイルは自動生成である。直接編集しない。
// 生成元: perception-control/stimulus/schultz2013.js（sha256 先頭16桁: ${hash}）
// 生成方法: node perception-control/demo/build.mjs
// 公開する名前: window.Schultz2013.{${names.join(', ')}}
(function (global) {
'use strict';
${body}
global.Schultz2013 = Object.freeze({ ${names.join(', ')} });
})(typeof window !== 'undefined' ? window : globalThis);
`;
writeFileSync(outPath, out);

// ---- 確認：元の module と生成物で、同じ種から同じ軌道が出るか -------------------
const mod = await import(pathToFileURL(srcPath).href);
const sandbox = { Math, Float64Array, Int32Array, Object, Error, Infinity };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(out, sandbox, { filename: 'stimulus.js' });
const S = sandbox.Schultz2013;
for (const n of names) if (!(n in S)) throw new Error(`window.Schultz2013.${n} がない`);
for (const beta of [0, 0.5, 1]) {
  const o = { beta, model: 'vector', seed: 12345, pxPerDeg: 35 };
  const a = mod.generateTrajectory(o), b = S.generateTrajectory(o);
  if (a.n !== b.n) throw new Error('フレーム数が一致しない');
  for (let i = 0; i < a.n; i++) {
    if (a.x[i] !== b.x[i] || a.y[i] !== b.y[i]) throw new Error(`beta=${beta} の ${i} フレーム目が一致しない`);
  }
}
console.log(`wrote ${outPath}`);
console.log(`exports: ${names.join(', ')}`);
console.log('check: 元の module と同じ種で同じ軌道（beta = 0, 0.5, 1）: OK');
