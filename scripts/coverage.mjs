import { STROKED_PAINTS } from "./icons.mjs";

const GRID = 96;
const SCALE = GRID / 24;
const INV_SCALE = 24 / GRID;
const HALF_STROKE = 1;
const HALF_STROKE_SQ = HALF_STROKE * HALF_STROKE;
const CURVE_STEPS = 16;

// Precomputed cubic Bezier basis weights for step = 1..CURVE_STEPS.
const B0 = new Float64Array(CURVE_STEPS);
const B1 = new Float64Array(CURVE_STEPS);
const B2 = new Float64Array(CURVE_STEPS);
const B3 = new Float64Array(CURVE_STEPS);
for (let step = 1; step <= CURVE_STEPS; step++) {
  const t = step / CURVE_STEPS;
  const u = 1 - t;
  B0[step - 1] = u * u * u;
  B1[step - 1] = 3 * u * u * t;
  B2[step - 1] = 3 * u * t * t;
  B3[step - 1] = t * t * t;
}

const CENTERS = new Float64Array(GRID);
for (let i = 0; i < GRID; i++) CENTERS[i] = (i + 0.5) * INV_SCALE;

// Reusable scratch buffers shared across calls.
const gridA = new Uint8Array(GRID * GRID);
const gridB = new Uint8Array(GRID * GRID);
let pts = new Float64Array(4096);
let subStart = new Int32Array(256);
let subEnd = new Int32Array(256);
let subClosed = new Uint8Array(256);

let eMinY = new Float64Array(2048);
let eMaxY = new Float64Array(2048);
let eX1 = new Float64Array(2048);
let eY1 = new Float64Array(2048);
let eDx = new Float64Array(2048);
let eDy = new Float64Array(2048);
let eDir = new Int8Array(2048);
let crossX = new Float64Array(2048);
let crossDir = new Int8Array(2048);

function ensurePts(needed) {
  if (needed <= pts.length) return;
  const next = new Float64Array(Math.max(needed, pts.length * 2));
  next.set(pts);
  pts = next;
}

function ensureSubs(needed) {
  if (needed <= subStart.length) return;
  const cap = Math.max(needed, subStart.length * 2);
  const ns = new Int32Array(cap);
  const ne = new Int32Array(cap);
  const nc = new Uint8Array(cap);
  ns.set(subStart);
  ne.set(subEnd);
  nc.set(subClosed);
  subStart = ns;
  subEnd = ne;
  subClosed = nc;
}

// Called once up front with totalVerts >= edgeCount; discards previous contents.
function ensureEdges(needed) {
  if (needed <= eMinY.length) return;
  const cap = Math.max(needed, eMinY.length * 2);
  eMinY = new Float64Array(cap);
  eMaxY = new Float64Array(cap);
  eX1 = new Float64Array(cap);
  eY1 = new Float64Array(cap);
  eDx = new Float64Array(cap);
  eDy = new Float64Array(cap);
  eDir = new Int8Array(cap);
  crossX = new Float64Array(cap);
  crossDir = new Int8Array(cap);
}

function parsePolylines(d, label) {
  const len = d.length;
  let pos = 0;
  let ptLen = 0;
  let subLen = 0;
  let curSub = -1;
  let x = 0;
  let y = 0;
  let command = 0;

  const skipSep = () => {
    while (pos < len) {
      const c = d.charCodeAt(pos);
      if (c === 32 || c === 44 || c === 9 || c === 10 || c === 13) pos++;
      else break;
    }
  };

  const skipDigits = () => {
    while (pos < len) {
      const c = d.charCodeAt(pos);
      if (c >= 48 && c <= 57) pos++;
      else break;
    }
  };

  const readNumber = () => {
    skipSep();
    const start = pos;
    if (pos < len && d.charCodeAt(pos) === 45) pos++;
    skipDigits();
    if (pos < len && d.charCodeAt(pos) === 46) {
      pos++;
      skipDigits();
    }
    if (pos < len && (d.charCodeAt(pos) === 101 || d.charCodeAt(pos) === 69)) {
      pos++;
      if (pos < len && (d.charCodeAt(pos) === 45 || d.charCodeAt(pos) === 43)) pos++;
      skipDigits();
    }
    const value = Number(d.slice(start, pos));
    if (pos === start || Number.isNaN(value)) throw new Error(`${label}: expected a number at ${start} in the path`);
    return value;
  };

  const addPt = (px, py) => {
    ensurePts(ptLen + 2);
    pts[ptLen++] = px;
    pts[ptLen++] = py;
    subEnd[curSub] = ptLen;
  };

  const startSub = (px, py) => {
    ensureSubs(subLen + 1);
    curSub = subLen++;
    subStart[curSub] = ptLen;
    subClosed[curSub] = 0;
    addPt(px, py);
  };

  while (pos < len) {
    skipSep();
    if (pos >= len) break;
    const ch = d.charCodeAt(pos);
    if ((ch >= 65 && ch <= 90) || (ch >= 97 && ch <= 122)) {
      command = ch;
      pos++;
    }
    if (command === 77) {
      x = readNumber();
      y = readNumber();
      startSub(x, y);
      command = 76;
    } else if (curSub < 0) {
      throw new Error(`${label}: path command ${command ? String.fromCharCode(command) : undefined} before M`);
    } else if (command === 76) {
      x = readNumber();
      y = readNumber();
      addPt(x, y);
    } else if (command === 72) {
      x = readNumber();
      addPt(x, y);
    } else if (command === 86) {
      y = readNumber();
      addPt(x, y);
    } else if (command === 67) {
      const x1 = readNumber();
      const y1 = readNumber();
      const x2 = readNumber();
      const y2 = readNumber();
      const x3 = readNumber();
      const y3 = readNumber();
      ensurePts(ptLen + CURVE_STEPS * 2);
      for (let s = 0; s < CURVE_STEPS; s++) {
        pts[ptLen++] = B0[s] * x + B1[s] * x1 + B2[s] * x2 + B3[s] * x3;
        pts[ptLen++] = B0[s] * y + B1[s] * y1 + B2[s] * y2 + B3[s] * y3;
      }
      subEnd[curSub] = ptLen;
      x = x3;
      y = y3;
    } else if (command === 90) {
      subClosed[curSub] = 1;
      const s0 = subStart[curSub];
      x = pts[s0];
      y = pts[s0 + 1];
      startSub(x, y);
      command = 0;
    } else {
      throw new Error(`${label}: path command ${command ? String.fromCharCode(command) : undefined} is not supported`);
    }
  }
  return subLen;
}

function fillArea(grid, subLen) {
  let edgeCount = 0;
  let totalVerts = 0;
  for (let s = 0; s < subLen; s++) {
    const count = (subEnd[s] - subStart[s]) >> 1;
    if (count > 1 || subClosed[s]) totalVerts += count;
  }
  if (totalVerts === 0) return;
  ensureEdges(totalVerts);

  let minRow = GRID;
  let maxRow = -1;

  for (let s = 0; s < subLen; s++) {
    const start = subStart[s];
    const end = subEnd[s];
    const count = (end - start) >> 1;
    if (count <= 1 && !subClosed[s]) continue;
    for (let i = start; i < end; i += 2) {
      const next = i + 2 < end ? i + 2 : start;
      const y1 = pts[i + 1];
      const y2 = pts[next + 1];
      if (y1 === y2) continue;
      const x1 = pts[i];
      const x2 = pts[next];
      const lo = y1 < y2 ? y1 : y2;
      const hi = y1 < y2 ? y2 : y1;
      eMinY[edgeCount] = lo;
      eMaxY[edgeCount] = hi;
      eX1[edgeCount] = x1;
      eY1[edgeCount] = y1;
      eDx[edgeCount] = x2 - x1;
      eDy[edgeCount] = y2 - y1;
      eDir[edgeCount] = y2 > y1 ? 1 : -1;
      edgeCount++;
      const r0 = Math.floor(lo * SCALE);
      const r1 = Math.ceil(hi * SCALE);
      if (r0 < minRow) minRow = r0;
      if (r1 > maxRow) maxRow = r1;
    }
  }

  if (edgeCount === 0) return;
  if (minRow < 0) minRow = 0;
  if (maxRow >= GRID) maxRow = GRID - 1;

  for (let row = minRow; row <= maxRow; row++) {
    const sy = CENTERS[row];
    let cLen = 0;
    for (let e = 0; e < edgeCount; e++) {
      if (sy < eMinY[e] || sy >= eMaxY[e]) continue;
      const cx = eX1[e] + ((sy - eY1[e]) / eDy[e]) * eDx[e];
      const cd = eDir[e];
      let k = cLen;
      while (k > 0 && crossX[k - 1] > cx) {
        crossX[k] = crossX[k - 1];
        crossDir[k] = crossDir[k - 1];
        k--;
      }
      crossX[k] = cx;
      crossDir[k] = cd;
      cLen++;
    }
    if (cLen < 2) continue;
    const rowOff = row * GRID;
    let winding = 0;
    for (let i = 0; i < cLen - 1; i++) {
      winding += crossDir[i];
      if (!winding) continue;
      let from = Math.ceil(crossX[i] * SCALE - 0.5);
      let to = Math.floor(crossX[i + 1] * SCALE - 0.5);
      if (from < 0) from = 0;
      if (to >= GRID) to = GRID - 1;
      for (let col = from; col <= to; col++) grid[rowOff + col] = 1;
    }
  }
}

function strokeArea(grid, subLen) {
  for (let s = 0; s < subLen; s++) {
    const start = subStart[s];
    const end = subEnd[s];
    const count = (end - start) >> 1;
    if (count <= 1 && !subClosed[s]) continue;
    const closed = subClosed[s];
    for (let i = start; i < end; i += 2) {
      const x1 = pts[i];
      const y1 = pts[i + 1];
      let x2 = x1;
      let y2 = y1;
      if (i + 2 < end) {
        x2 = pts[i + 2];
        y2 = pts[i + 3];
      } else if (closed) {
        x2 = pts[start];
        y2 = pts[start + 1];
      }
      const dx = x2 - x1;
      const dy = y2 - y1;
      const length = dx * dx + dy * dy;

      const minY = y1 < y2 ? y1 : y2;
      const maxY = y1 < y2 ? y2 : y1;
      const minX = x1 < x2 ? x1 : x2;
      const maxX = x1 < x2 ? x2 : x1;

      const r0 = Math.min(GRID - 1, Math.max(0, Math.round((minY - HALF_STROKE) * SCALE)));
      const r1 = Math.min(GRID - 1, Math.max(0, Math.round((maxY + HALF_STROKE) * SCALE)));
      const c0 = Math.min(GRID - 1, Math.max(0, Math.round((minX - HALF_STROKE) * SCALE)));
      const c1 = Math.min(GRID - 1, Math.max(0, Math.round((maxX + HALF_STROKE) * SCALE)));

      for (let row = r0; row <= r1; row++) {
        const sy = CENTERS[row];
        const yDot = (sy - y1) * dy;
        const rowOff = row * GRID;
        for (let col = c0; col <= c1; col++) {
          const idx = rowOff + col;
          if (grid[idx]) continue;
          const sx = CENTERS[col];
          let t = length ? ((sx - x1) * dx + yDot) / length : 0;
          if (t < 0) t = 0;
          else if (t > 1) t = 1;
          const ex = sx - (x1 + t * dx);
          const ey = sy - (y1 + t * dy);
          if (ex * ex + ey * ey <= HALF_STROKE_SQ) grid[idx] = 1;
        }
      }
    }
  }
}

function coverage(grid, nodes, label) {
  grid.fill(0);
  for (let i = 0; i < nodes.length; i++) {
    const [paint, d] = nodes[i];
    const subLen = parsePolylines(d, label);
    if (paint < STROKED_PAINTS) strokeArea(grid, subLen);
    else fillArea(grid, subLen);
  }
}

export function sameArea(a, b, label) {
  coverage(gridA, a, label);
  coverage(gridB, b, label);
  // Outlined strokes leave thin slivers along edges, only a solid block of differing samples is an own surface.
  for (let row = 1; row < GRID - 1; row++) {
    const rPrev = (row - 1) * GRID;
    const rCurr = row * GRID;
    const rNext = (row + 1) * GRID;
    for (let col = 1; col < GRID - 1; col++) {
      if (gridA[rCurr + col] === gridB[rCurr + col]) continue;
      if (
        gridA[rPrev + col - 1] !== gridB[rPrev + col - 1] &&
        gridA[rPrev + col] !== gridB[rPrev + col] &&
        gridA[rPrev + col + 1] !== gridB[rPrev + col + 1] &&
        gridA[rCurr + col - 1] !== gridB[rCurr + col - 1] &&
        gridA[rCurr + col + 1] !== gridB[rCurr + col + 1] &&
        gridA[rNext + col - 1] !== gridB[rNext + col - 1] &&
        gridA[rNext + col] !== gridB[rNext + col] &&
        gridA[rNext + col + 1] !== gridB[rNext + col + 1]
      ) {
        return false;
      }
    }
  }
  return true;
}
