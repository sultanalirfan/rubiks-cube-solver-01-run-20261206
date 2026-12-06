// SalsaCube2 — Rubik's Cube solver for make.fun rubiks-cube-solver-01-run-20261206.
// Deterministic six-view G1 two-phase search: JS orchestration (views,
// premoves, move reduction) around a C search core compiled to WebAssembly
// (embedded brotli+base64 below; every executed byte is in this file).
// Phase-1 coordinates twist/flip/slice with sliceFlip/sliceTwist/twistFlip
// pruning; phase-2 cornerPerm/udEdgePerm/slicePerm with cornerSlice/
// edgeSlice pruning; endpoint enumeration sorted by phase-2 lower bound;
// memoised phase-2 bounds; deterministic node budgets (no clock).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { brotliDecompressSync } from 'node:zlib';
const WASM_B64 = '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';
// Plain JavaScript (no TS syntax) so this file packs verbatim via Brotli-11.

// ---- cubie model (kit cube.mjs conventions: faces U R F D L B; move = face*3+power) ----
const FN = 'URFDLB';
const CP0 = [0, 1, 2, 3, 4, 5, 6, 7], EP0 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
// Quarter turns U R F D L B as [cp, co, ep, eo] (kit BASIC).
const Q = [
  { cp: [3, 0, 1, 2, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [4, 1, 2, 0, 7, 5, 6, 3], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [1, 5, 2, 3, 0, 4, 6, 7], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  { cp: [0, 1, 2, 3, 5, 6, 7, 4], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 2, 6, 3, 4, 1, 5, 7], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 1, 3, 7, 4, 5, 2, 6], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];
// MOVES[m]: cubie delta for move m (quarter turns composed).
function mulC(a, b) { // a*b (b applied after a) on plain arrays [cp,co,ep,eo]
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) { const s = b[0][i]; cp[i] = a[0][s]; co[i] = (a[1][s] + b[1][i]) % 3; }
  for (let i = 0; i < 12; i++) { const s = b[2][i]; ep[i] = a[2][s]; eo[i] = (a[3][s] + b[3][i]) & 1; }
  return [cp, co, ep, eo];
}
const ID = [CP0.slice(), [0, 0, 0, 0, 0, 0, 0, 0], EP0.slice(), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]];
const MOVES = (() => {
  const out = [];
  for (let f = 0; f < 6; f++) {
    let cur = [Q[f].cp.slice(), Q[f].co.slice(), Q[f].ep.slice(), Q[f].eo.slice()];
    out.push(cur);
    for (let p = 1; p < 3; p++) { cur = mulC(cur, out[f * 3]); out.push(cur); }
  }
  return out;
})();
const invM = (m) => ((m / 3) | 0) * 3 + [2, 1, 0][m % 3];
const moveName = (m) => FN[(m / 3) | 0] + ['', '2', "'"][m % 3];
function applyCubie(c, moves) { // c=[cp,co,ep,eo], returns new cubie
  let cur = [c[0].slice(), c[1].slice(), c[2].slice(), c[3].slice()];
  for (const m of moves) cur = mulC(cur, MOVES[m]);
  return cur;
}
function isSolvedC(c) {
  for (let i = 0; i < 8; i++) if (c[0][i] !== i || c[1][i] !== 0) return false;
  for (let i = 0; i < 12; i++) if (c[2][i] !== i || c[3][i] !== 0) return false;
  return true;
}
function invertCubie(c) {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) { cp[c[0][i]] = i; co[c[0][i]] = (3 - c[1][i]) % 3; }
  for (let i = 0; i < 12; i++) { ep[c[2][i]] = i; eo[c[2][i]] = c[3][i]; }
  return [cp, co, ep, eo];
}
// ---- facelet parsing (kit cube.mjs conventions) ----
const fI = (f, n) => 9 * FN.indexOf(f) + n - 1;
const CF = [
  [fI('U', 9), fI('R', 1), fI('F', 3)], [fI('U', 7), fI('F', 1), fI('L', 3)],
  [fI('U', 1), fI('L', 1), fI('B', 3)], [fI('U', 3), fI('B', 1), fI('R', 3)],
  [fI('D', 3), fI('F', 9), fI('R', 7)], [fI('D', 1), fI('L', 9), fI('F', 7)],
  [fI('D', 7), fI('B', 9), fI('L', 7)], [fI('D', 9), fI('R', 9), fI('B', 7)],
];
const EF = [
  [fI('U', 6), fI('R', 2)], [fI('U', 8), fI('F', 2)], [fI('U', 4), fI('L', 2)], [fI('U', 2), fI('B', 2)],
  [fI('D', 6), fI('R', 8)], [fI('D', 2), fI('F', 8)], [fI('D', 4), fI('L', 8)], [fI('D', 8), fI('B', 8)],
  [fI('F', 6), fI('R', 4)], [fI('F', 4), fI('L', 6)], [fI('B', 6), fI('L', 4)], [fI('B', 4), fI('R', 6)],
];
const CC = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EC = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];
function fromFacelets(s) {
  if (typeof s !== 'string' || !/^[URFDLB]{54}$/.test(s)) return null;
  for (let i = 0; i < 6; i++) if (s[9 * i + 4] !== FN[i]) return null;
  const c = [CP0.slice(), [0, 0, 0, 0, 0, 0, 0, 0], EP0.slice(), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]];
  const seenC = new Set(), seenE = new Set();
  for (let i = 0; i < 8; i++) {
    let ori = 0;
    while (ori < 3 && s[CF[i][ori]] !== 'U' && s[CF[i][ori]] !== 'D') ori++;
    if (ori === 3) return null;
    const j = CC.findIndex((cc) => cc[0] === s[CF[i][ori]] && cc[1] === s[CF[i][(ori + 1) % 3]] && cc[2] === s[CF[i][(ori + 2) % 3]]);
    if (j < 0 || seenC.has(j)) return null;
    seenC.add(j); c[0][i] = j; c[1][i] = ori;
  }
  for (let i = 0; i < 12; i++) {
    const a = s[EF[i][0]], b = s[EF[i][1]];
    let j = EC.findIndex((ec) => ec[0] === a && ec[1] === b), o = 0;
    if (j < 0) { j = EC.findIndex((ec) => ec[0] === b && ec[1] === a); o = 1; }
    if (j < 0 || seenE.has(j)) return null;
    seenE.add(j); c[2][i] = j; c[3][i] = o;
  }
  return c;
}
function toFacelets(c) {
  const out = new Array(54);
  for (let i = 0; i < 6; i++) out[9 * i + 4] = FN[i];
  for (let i = 0; i < 8; i++) for (let n = 0; n < 3; n++) out[CF[i][(n + c[1][i]) % 3]] = CC[c[0][i]][n];
  for (let i = 0; i < 12; i++) for (let n = 0; n < 2; n++) out[EF[i][(n + c[3][i]) % 2]] = EC[c[2][i]][n];
  return out.join('');
}
// ---- views: 3 choices of UD axis x {normal, inverse} = 6 views ----
// A view is a whole-cube rotation (3D matrix) + optional inversion (NISS).
// Facelets are relabelled through the rotation; a solution of the view maps
// back by relabelling each move's face through the inverse rotation.
const FPOS = [], FNOR = [];
{
  const defs = [
    { n: [0, 1, 0], pos: (r, c) => [c - 1, 1, r - 1] },
    { n: [1, 0, 0], pos: (r, c) => [1, 1 - r, 1 - c] },
    { n: [0, 0, 1], pos: (r, c) => [c - 1, 1 - r, 1] },
    { n: [0, -1, 0], pos: (r, c) => [c - 1, -1, 1 - r] },
    { n: [-1, 0, 0], pos: (r, c) => [-1, 1 - r, c - 1] },
    { n: [0, 0, -1], pos: (r, c) => [1 - c, 1 - r, -1] },
  ];
  for (const d of defs) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { FPOS.push(d.pos(r, c)); FNOR.push(d.n); }
}
const FN3 = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];
const mVec = (M, v) => [
  M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2],
  M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2],
  M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2],
];
const mMul = (A, B) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j]));
const mKey = (M) => M.flat().join(',');
const mInv = (M) => [[M[0][0], M[1][0], M[2][0]], [M[0][1], M[1][1], M[2][1]], [M[0][2], M[1][2], M[2][2]]];
const ROTATIONS = (() => {
  const seen = new Map();
  const IDM = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const RX = [[1, 0, 0], [0, 0, -1], [0, 1, 0]], RY = [[0, 0, 1], [0, 1, 0], [-1, 0, 0]];
  seen.set(mKey(IDM), IDM);
  const q = [IDM];
  while (q.length) {
    const cur = q.shift();
    for (const g of [RX, RY]) {
      const n = mMul(g, cur);
      if (!seen.has(mKey(n))) { seen.set(mKey(n), n); q.push(n); }
    }
  }
  return [...seen.values()];
})();
const AXES = (() => {
  // One rotation per physical UD axis: the new U face must be old U, old R,
  // old F (axes Y, X, Z, in that order).
  // NOTE: selecting by the Y-IMAGE (R.Y) is wrong — the view's UD axis is
  // set by the PREIMAGE (R^-1.Y, i.e. which old face becomes U). Picking
  // by R.Y gives +Y, +Z, -Y images whose views cover only the Y and Z
  // axes. Select on the preimage instead.
  const want = [[0, 1, 0], [1, 0, 0], [0, 0, 1]];
  const out = [];
  for (const w of want) {
    const R = ROTATIONS.find((r) => { const y = mVec(mInv(r), [0, 1, 0]); return y[0] === w[0] && y[1] === w[1] && y[2] === w[2]; });
    if (R) out.push(R);
  }
  return out;
})();
const IDX_KEY = new Map();
for (let i = 0; i < 54; i++) IDX_KEY.set(FPOS[i].join(',') + '|' + FNOR[i].join(','), i);
function buildView(R, inverse) {
  const Ri = mInv(R);
  const src = new Array(54);
  for (let j = 0; j < 54; j++) {
    const p = mVec(Ri, FPOS[j]), n = mVec(Ri, FNOR[j]);
    src[j] = IDX_KEY.get(p.join(',') + '|' + n.join(','));
  }
  const sigma = new Array(6), tau = new Array(6);
  for (let f = 0; f < 6; f++) {
    const n = mVec(R, FN3[f]);
    sigma[f] = FN3.findIndex((v) => v[0] === n[0] && v[1] === n[1] && v[2] === n[2]);
    const n2 = mVec(Ri, FN3[f]);
    tau[f] = FN3.findIndex((v) => v[0] === n2[0] && v[1] === n2[1] && v[2] === n2[2]);
  }
  return { src, sigma, tau, inverse };
}
const VIEWS = (() => {
  const out = [];
  for (const R of AXES) { out.push(buildView(R, false)); out.push(buildView(R, true)); }
  return out;
})();
function viewCubie(c, v) {
  const base = v.inverse ? invertCubie(c) : c;
  const s = toFacelets(base);
  const out = new Array(54);
  for (let j = 0; j < 54; j++) out[j] = FN[v.sigma[FN.indexOf(s[v.src[j]])]];
  const parsed = fromFacelets(out.join(''));
  if (parsed === null) throw new Error('view cube does not parse');
  return parsed;
}
function unmapMoves(moves, v) {
  const rot = moves.map((m) => v.tau[FACE_OF(m)] * 3 + (m % 3));
  if (!v.inverse) return rot;
  const out = [];
  for (let i = rot.length - 1; i >= 0; i--) out.push(invM(rot[i]));
  return out;
}
// ---- move-sequence reduction (merge same-face neighbours, incl. across one
// commuting opposite-face move). Never changes the cube effect. ----
function reduceMoves(moves) {
  let seq = moves.map((m) => ({ f: FACE_OF(m), e: (m % 3) + 1 }));
  let changed = true, guard = 0;
  while (changed && guard++ < 64) {
    changed = false;
    const out = [];
    for (const mv of seq) {
      const last = out[out.length - 1];
      if (last && last.f === mv.f) {
        last.e = (last.e + mv.e) % 4;
        if (last.e === 0) out.pop();
        changed = true;
      } else out.push({ ...mv });
    }
    seq = out;
    for (let i = 0; i + 2 < seq.length; i++) {
      if (seq[i].f === seq[i + 2].f && seq[i + 1].f === OPP[seq[i].f]) {
        const merged = (seq[i].e + seq[i + 2].e) % 4, mid = seq[i + 1];
        seq = seq.slice(0, i).concat(merged === 0 ? [mid] : [{ f: seq[i].f, e: merged }, mid]).concat(seq.slice(i + 3));
        changed = true;
        break;
      }
    }
  }
  const out = [];
  for (const mv of seq) if (mv.e !== 0) out.push(mv.f * 3 + (mv.e - 1));
  return out;
}

// ---- WASM core (C two-phase search, brotli+base64 embedded below) ----
const FACE_OF = (m) => (m / 3) | 0;
const OPP = [3, 4, 5, 0, 1, 2];
let W = null;
function initWasm() {
  const bytes = brotliDecompressSync(Buffer.from(WASM_B64, 'base64'));
  const mod = new WebAssembly.Module(bytes);
  W = new WebAssembly.Instance(mod, {}).exports;
  W.init_tables();
}
function callD1(facelets, target, d1, enumCap, totalCap, offset, reset) {
  const m = new Uint8Array(W.memory.buffer);
  const ptr = W.input_ptr();
  for (let i = 0; i < 54; i++) m[ptr + i] = facelets.charCodeAt(i);
  const r = W.solve_d1(target, d1, enumCap >>> 0, Math.floor(enumCap / 4294967296),
    totalCap >>> 0, Math.floor(totalCap / 4294967296), offset, reset ? 1 : 0);
  const nodes = (W.nodes_hi() >>> 0) * 4294967296 + (W.nodes_lo() >>> 0);
  let moves = null;
  if (r >= 0) {
    const op = W.output_ptr();
    moves = [...new Uint8Array(W.memory.buffer).slice(op, op + r)];
  }
  return { r, nodes, moves };
}
// Deterministic node budget per cube (work, not clock): 3,000,000 nodes.
// Local practice wall ~9-10 s for 10 cubes incl. table init, well inside
// the 60 s grader wall even on a several-times-slower CPU.
const CUBE_BUDGET = 3000000;
function solveCube(cube, budget) {
  let used = 0;
  let best = null;
  const accept = (moves) => {
    if (!moves) return false;
    const red = reduceMoves(moves);
    if (red.length && isSolvedC(applyCubie(cube, red)) && (!best || red.length < best.length)) { best = red; return true; }
    return false;
  };
  if (isSolvedC(cube)) return [];
  const enumCapFor = (d1) => d1 <= 10 ? 60000 : d1 === 11 ? 120000 : d1 === 12 ? 700000 : 2500000;
  const d1order = [11, 10, 12, 9, 13];
  const viewBudgetTotal = Math.floor(budget * 0.6);
  for (let vi = 0; vi < 6 && used < viewBudgetTotal; vi++) {
    const vc = viewCubie(cube, VIEWS[vi]);
    const fl = toFacelets(vc);
    let viewBudget = Math.floor((viewBudgetTotal - used) / (6 - vi));
    let viewUsed = 0;
    let first = true;
    for (let target = (best ? best.length - 1 : 19); target >= 15 && viewUsed < viewBudget; target--) {
      let improved = false;
      for (const d1 of d1order) {
        if (d1 > target - 4) continue;
        const cap = Math.min(viewBudget - viewUsed, viewBudgetTotal - used);
        if (cap <= 0) break;
        const res = callD1(fl, target, d1, Math.min(enumCapFor(d1), cap), cap, vi * 3, first);
        first = false;
        used += res.nodes; viewUsed += res.nodes;
        if (res.moves && accept(unmapMoves(res.moves, VIEWS[vi]))) { improved = true; break; }
      }
      if (!improved && !best && target === 19) {
        for (const t2 of [20, 21]) {
          const cap = Math.min(viewBudget - viewUsed + 300000, budget - used);
          if (cap <= 0) break;
          const res = callD1(fl, t2, 11, 120000, cap, vi * 3, false);
          used += res.nodes; viewUsed += res.nodes;
          if (res.moves && accept(unmapMoves(res.moves, VIEWS[vi]))) break;
        }
        break;
      }
      if (!improved) break;
    }
  }
  // Single-move premove phase with the remaining budget.
  if (best && best.length > 16) {
    outer:
    for (let vi = 0; vi < 6 && used < budget; vi++) {
      const vc = viewCubie(cube, VIEWS[vi]);
      for (let p = 0; p < 18 && used < budget; p++) {
        const pc = applyCubie(vc, [p]);
        const fl = toFacelets(pc);
        const target = best.length - 2;
        if (target < 14) break outer;
        const cap = Math.min(250000, budget - used);
        const res = callD1(fl, target, 11, 120000, cap, p, true);
        used += res.nodes;
        if (res.moves) {
          accept(unmapMoves([p].concat(res.moves), VIEWS[vi]));
          if (best.length <= 16) break outer;
        }
      }
    }
  }
  return best || [];
}
function main() {
  initWasm();
  const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  for (const id of readdirSync(inputDir).sort()) {
    let cube = null;
    try { cube = fromFacelets(readFileSync(join(inputDir, id, 'cube.txt'), 'utf8').trim()); } catch { cube = null; }
    let best = [];
    if (cube !== null) {
      best = solveCube(cube, CUBE_BUDGET);
      if (!isSolvedC(applyCubie(cube, best))) best = [];
    }
    mkdirSync(join(outputDir, id), { recursive: true });
    writeFileSync(join(outputDir, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
  }
}
main();
