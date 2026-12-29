import { readFileSync } from "node:fs";
import { matchIntent } from "./intent.js";
import { matchIconsCorrected, scoreIcon, searchTerms } from "./search.js";

export const STYLES = ["line", "duocolor", "duotone", "fill", "bulk"];
export const RADII = ["sharp", "regular", "round"];
export const STROKED = new Set(["line", "duocolor", "duotone"]);
export const SITE = "https://coolicons.cool";

const read = (file) => JSON.parse(readFileSync(new URL(`./data/${file}`, import.meta.url), "utf8"));

let set;
const chunks = new Map();
let byName;
let byNameLength;
let componentNames;

export function iconSet() {
  set ??= read("index.json");
  return set;
}

function lookup() {
  byName ??= new Map(iconSet().icons.map((icon) => [icon.name, icon]));
  return byName;
}

// 26-bit lowercase ASCII letter presence mask. Each edit removes at most one
// distinct missing letter (and transpositions remove none), so both directional
// set-difference counts are sound lower bounds on OSA Damerau-Levenshtein distance.
function letterMask(str) {
  let mask = 0;
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i) - 97;
    if (code >= 0 && code < 26) mask |= 1 << code;
  }
  return mask;
}

function popcount(x) {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

function namesByLength() {
  if (byNameLength) return byNameLength;
  byNameLength = new Map();
  for (const icon of iconSet().icons) {
    const len = icon.name.length;
    let bucket = byNameLength.get(len);
    if (!bucket) {
      bucket = [];
      byNameLength.set(len, bucket);
    }
    bucket.push({ name: icon.name, mask: letterMask(icon.name) });
  }
  return byNameLength;
}

export class LookupError extends Error {
  constructor(message, suggestions = []) {
    super(message);
    this.suggestions = suggestions;
  }
}

export function toName(input) {
  return String(input)
    .trim()
    .replace(/Icon$/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();
}

export function findIcon(input) {
  const name = toName(input);
  const icon = lookup().get(name);
  if (icon) return icon;
  const suggestions = suggest(name);
  throw new LookupError(
    `No coolicons icon is named "${name}".${suggestions.length ? ` Did you mean ${suggestions.join(", ")}?` : ""}`,
    suggestions,
  );
}

export function checkVariant(style = "line", radius = "regular") {
  if (!STYLES.includes(style)) throw new LookupError(`Unknown style "${style}". Styles: ${STYLES.join(", ")}.`);
  if (!RADII.includes(radius)) throw new LookupError(`Unknown radius "${radius}". Radii: ${RADII.join(", ")}.`);
  return { style, radius };
}

export function search(query, limit = 10) {
  const result = matchIntent(iconSet().icons, query);
  return { ...result, icons: result.icons.slice(0, limit), suggestions: result.suggestions.slice(0, limit) };
}

const FILLER = new Set(["a", "an", "and", "as", "for", "icon", "icons", "in", "of", "on", "or", "the", "to", "with"]);

export function searchPartial(query, limit = 10) {
  const terms = searchTerms(query).filter((term) => !FILLER.has(term));
  if (!terms.length) return [];
  const termArgs = terms.map((term) => [term]);
  const entries = [];
  for (const icon of iconSet().icons) {
    let matchCount = 0;
    let rank = 0;
    let missing = null;
    for (let t = 0; t < terms.length; t++) {
      const score = scoreIcon(icon, termArgs[t]);
      if (score) {
        matchCount++;
        rank += score;
      } else {
        missing ??= [];
        missing.push(terms[t]);
      }
    }
    if (matchCount) entries.push({ icon, matchCount, rank, missing: missing ?? [] });
  }
  entries.sort(
    (a, b) =>
      b.matchCount - a.matchCount ||
      b.rank - a.rank ||
      a.icon.name.length - b.icon.name.length ||
      a.icon.name.localeCompare(b.icon.name),
  );
  return entries.slice(0, limit).map(({ icon, missing }) => ({ ...icon, missing }));
}

export function findAll(query, limit = 10) {
  const { icons, ...rest } = search(query, limit);
  if (icons.length) return { ...rest, hits: icons, weak: [] };
  const partial = searchPartial(query, limit);
  const hits = [];
  const hitNames = new Set();
  for (const icon of partial) {
    if (!icon.missing.length) {
      hits.push(icon);
      hitNames.add(icon.name);
    }
  }
  const suggestions = [];
  const suggestionNames = new Set();
  for (const icon of rest.suggestions) {
    if (!hitNames.has(icon.name)) {
      suggestions.push(icon);
      suggestionNames.add(icon.name);
    }
  }
  const weak = [];
  for (const icon of partial) {
    if (icon.missing.length && !suggestionNames.has(icon.name)) weak.push(icon);
  }
  return { ...rest, hits, suggestions, weak };
}

let distPrev2 = new Int32Array(64);
let distPrev1 = new Int32Array(64);
let distCurr = new Int32Array(64);

function distance(a, b, maxCost) {
  const al = a.length;
  const bl = b.length;
  if (Math.abs(al - bl) > maxCost) return maxCost + 1;
  const needed = bl + 1;
  if (distCurr.length < needed) {
    const cap = Math.max(needed, distCurr.length * 2);
    distPrev2 = new Int32Array(cap);
    distPrev1 = new Int32Array(cap);
    distCurr = new Int32Array(cap);
  }
  let p2 = distPrev2;
  let p1 = distPrev1;
  let cur = distCurr;
  for (let j = 0; j <= bl; j++) p1[j] = j;
  for (let i = 1; i <= al; i++) {
    const ai = a.charCodeAt(i - 1);
    const aiPrev = i > 1 ? a.charCodeAt(i - 2) : -1;
    cur[0] = i;
    let rowMin = i;
    for (let j = 1; j <= bl; j++) {
      const bj = b.charCodeAt(j - 1);
      const cost = ai === bj ? 0 : 1;
      let val = p1[j] + 1;
      const ins = cur[j - 1] + 1;
      if (ins < val) val = ins;
      const sub = p1[j - 1] + cost;
      if (sub < val) val = sub;
      if (i > 1 && j > 1 && ai === b.charCodeAt(j - 2) && aiPrev === bj) {
        const trans = p2[j - 2] + 1;
        if (trans < val) val = trans;
      }
      cur[j] = val;
      if (val < rowMin) rowMin = val;
    }
    // Exact early exit: every cell in row i+1 (including transpositions via
    // p2[j-2] + 1, since rowMin(i-1) >= rowMin(i) - 1) is >= rowMin(i).
    if (rowMin > maxCost) return maxCost + 1;
    const tmp = p2;
    p2 = p1;
    p1 = cur;
    cur = tmp;
  }
  return p1[bl];
}

export function suggest(input, limit = 5) {
  const name = toName(input);
  if (!name) return [];
  const found = matchIconsCorrected(iconSet().icons, name.replaceAll("-", " "))
    .icons.slice(0, limit)
    .map((icon) => icon.name);
  if (found.length >= limit) return found;
  const foundSet = new Set(found);
  const maxCost = Math.max(2, Math.floor(name.length / 3));
  const buckets = namesByLength();
  const nameMask = letterMask(name);
  const minLen = Math.max(1, name.length - maxCost);
  const maxLen = name.length + maxCost;
  const near = [];
  for (let len = minLen; len <= maxLen; len++) {
    const bucket = buckets.get(len);
    if (!bucket) continue;
    for (let i = 0; i < bucket.length; i++) {
      const { name: candidate, mask } = bucket[i];
      if (popcount(nameMask & ~mask) > maxCost || popcount(mask & ~nameMask) > maxCost) continue;
      if (foundSet.has(candidate)) continue;
      const cost = distance(name, candidate, maxCost);
      if (cost <= maxCost) near.push({ name: candidate, cost });
    }
  }
  near.sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
  const out = found.slice();
  for (let i = 0; i < near.length && out.length < limit; i++) out.push(near[i].name);
  return out;
}

export function component(icon) {
  componentNames ??= new Map();
  let cached = componentNames.get(icon.name);
  if (cached !== undefined) return cached;
  const pascal = icon.name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
  cached = Object.hasOwn(iconSet().clashes, icon.name) ? `${pascal}Icon` : pascal;
  componentNames.set(icon.name, cached);
  return cached;
}

export function svg(input, { style = "line", radius = "regular", size = 24, strokeWidth = 2 } = {}) {
  const icon = findIcon(input);
  checkVariant(style, radius);
  const key = `${style}-${radius}`;
  if (!chunks.has(key)) chunks.set(key, read(`${key}.json`));
  let inner = chunks.get(key)[icon.name];
  if (STROKED.has(style) && Number(strokeWidth) !== 2) inner = inner.replaceAll('stroke-width="2"', `stroke-width="${strokeWidth}"`);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${inner}</svg>\n`;
}

const entry = (style, radius) => (style === "line" && radius === "regular" ? "" : radius === "regular" ? `/${style}` : `/${style}/${radius}`);

export function registryItem(icon, style = "line", radius = "regular") {
  return [style === "line" && radius === "regular" ? "" : style, radius === "regular" ? "" : radius, icon.name].filter(Boolean).join("/");
}

export function usage(inputs, { framework = "react", style = "line", radius = "regular" } = {}) {
  checkVariant(style, radius);
  const icons = [inputs].flat().map(findIcon);
  const names = icons.map(component);
  if (framework === "react" || framework === "vue") {
    const from = `@coolicons/${framework}${entry(style, radius)}`;
    const imports = `import { ${names.join(", ")} } from "${from}";`;
    const tags = names.map((name) => (framework === "react" ? `<${name} size={20} />` : `<${name} :size="20" />`)).join("\n");
    const code = framework === "react" ? `${imports}\n\n${tags}` : `<script setup>\n${imports}\n</script>\n\n<template>\n${tags}\n</template>`;
    return { install: `npm install @coolicons/${framework}`, code };
  }
  if (framework === "svg") {
    return {
      install: "npm install @coolicons/svg",
      code: icons.map((icon) => `@coolicons/svg/${style}/${radius}/${icon.name}.svg`).join("\n"),
    };
  }
  if (framework === "shadcn") {
    const items = icons.map((icon) => `@coolicons/${registryItem(icon, style, radius)}`);
    const files = icons.map((icon) => `components/icons/${registryItem(icon, style, radius)}.tsx`);
    return { install: `npx shadcn@latest add ${items.join(" ")}`, code: `Adds ${files.join(", ")} exporting ${names.join(", ")}.` };
  }
  throw new LookupError(`Unknown framework "${framework}". Use react, vue, svg or shadcn.`);
}
