import { STROKED_PAINTS } from "./icons.mjs";

const GRID = 96;
const SCALE = GRID / 24;
const HALF_STROKE = 1;
const CURVE_STEPS = 16;

function polylines(d, label) {
  const tokens = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g);
  const lines = [];
  let current;
  let x = 0;
  let y = 0;
  let index = 0;
  let command;
  const number = () => Number(tokens[index++]);
  while (index < tokens.length) {
    if (/[A-Za-z]/.test(tokens[index])) command = tokens[index++];
    if (command === "M") {
      x = number();
      y = number();
      current = { points: [[x, y]], closed: false };
      lines.push(current);
      command = "L";
    } else if (command === "L") {
      x = number();
      y = number();
      current.points.push([x, y]);
    } else if (command === "H") {
      x = number();
      current.points.push([x, y]);
    } else if (command === "V") {
      y = number();
      current.points.push([x, y]);
    } else if (command === "C") {
      const [x1, y1, x2, y2, x3, y3] = [number(), number(), number(), number(), number(), number()];
      for (let step = 1; step <= CURVE_STEPS; step++) {
        const t = step / CURVE_STEPS;
        const u = 1 - t;
        current.points.push([
          u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
          u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
        ]);
      }
      x = x3;
      y = y3;
    } else if (command === "Z") {
      current.closed = true;
      [x, y] = current.points[0];
      current = { points: [[x, y]], closed: false };
      lines.push(current);
      command = undefined;
    } else {
      throw new Error(`${label}: path command ${command} is not supported`);
    }
  }
  return lines.filter((line) => line.points.length > 1 || line.closed);
}

function fillArea(grid, lines) {
  const edges = [];
  for (const { points } of lines) for (let i = 0; i < points.length; i++) edges.push([points[i], points[(i + 1) % points.length]]);
  for (let row = 0; row < GRID; row++) {
    const sy = (row + 0.5) / SCALE;
    const crossings = [];
    for (const [[x1, y1], [x2, y2]] of edges) {
      if (y1 <= sy === y2 <= sy) continue;
      crossings.push([x1 + ((sy - y1) / (y2 - y1)) * (x2 - x1), y2 > y1 ? 1 : -1]);
    }
    crossings.sort((a, b) => a[0] - b[0]);
    let winding = 0;
    for (let i = 0; i < crossings.length - 1; i++) {
      winding += crossings[i][1];
      if (!winding) continue;
      const from = Math.max(0, Math.ceil(crossings[i][0] * SCALE - 0.5));
      const to = Math.min(GRID - 1, Math.floor(crossings[i + 1][0] * SCALE - 0.5));
      for (let column = from; column <= to; column++) grid[row * GRID + column] = 1;
    }
  }
}

function strokeArea(grid, lines) {
  for (const { points, closed } of lines) {
    const segments = points.map((point, i) => [point, points[i + 1] ?? (closed ? points[0] : point)]);
    for (const [[x1, y1], [x2, y2]] of segments) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const length = dx * dx + dy * dy;
      const rows = [Math.min(y1, y2) - HALF_STROKE, Math.max(y1, y2) + HALF_STROKE].map((v) => Math.min(GRID - 1, Math.max(0, Math.round(v * SCALE))));
      const columns = [Math.min(x1, x2) - HALF_STROKE, Math.max(x1, x2) + HALF_STROKE].map((v) => Math.min(GRID - 1, Math.max(0, Math.round(v * SCALE))));
      for (let row = rows[0]; row <= rows[1]; row++) {
        const sy = (row + 0.5) / SCALE;
        for (let column = columns[0]; column <= columns[1]; column++) {
          const sx = (column + 0.5) / SCALE;
          const t = length ? Math.max(0, Math.min(1, ((sx - x1) * dx + (sy - y1) * dy) / length)) : 0;
          const ex = sx - (x1 + t * dx);
          const ey = sy - (y1 + t * dy);
          if (ex * ex + ey * ey <= HALF_STROKE * HALF_STROKE) grid[row * GRID + column] = 1;
        }
      }
    }
  }
}

function coverage(nodes, label) {
  const grid = new Uint8Array(GRID * GRID);
  for (const [paint, d] of nodes) (paint < STROKED_PAINTS ? strokeArea : fillArea)(grid, polylines(d, label));
  return grid;
}

export function sameArea(a, b, label) {
  const first = coverage(a, label);
  const second = coverage(b, label);
  // Outlined strokes leave thin slivers along edges, only a solid block of differing samples is an own surface.
  const differs = (row, column) => first[row * GRID + column] !== second[row * GRID + column];
  for (let row = 1; row < GRID - 1; row++)
    for (let column = 1; column < GRID - 1; column++) {
      let solid = true;
      for (let dr = -1; dr <= 1 && solid; dr++) for (let dc = -1; dc <= 1 && solid; dc++) solid = differs(row + dr, column + dc);
      if (solid) return false;
    }
  return true;
}
