export function searchTerms(query) {
  return String(query).toLowerCase().trim().split(/\s+/).filter(Boolean);
}

const NOT_PLURAL = new Set(["news"]);
const EMPTY = [];

export function singulars(term) {
  if (
    term.length < 4 ||
    !term.endsWith("s") ||
    /(ss|us|is)$/.test(term) ||
    NOT_PLURAL.has(term)
  )
    return EMPTY;
  const forms = [term.slice(0, -1)];
  if (/(ss|x|z|ch|sh)es$/.test(term)) forms.push(term.slice(0, -2));
  if (term.endsWith("ies")) forms.push(`${term.slice(0, -3)}y`);
  return forms;
}

// Icon objects and arrays passed to match* are cached by reference and assumed
// immutable after the first search.
const iconMetaCache = new WeakMap();

function getIconMeta(icon) {
  let meta = iconMetaCache.get(icon);
  if (meta) return meta;
  const name = icon.name;
  const tokens = name.split("-");
  const tokenSet = new Set(tokens);
  const firstToken = tokens[0];
  const firstSingulars = singulars(firstToken);
  const wholeTokens = new Set(tokens);
  for (let i = 0; i < tokens.length; i++) {
    const forms = singulars(tokens[i]);
    for (let j = 0; j < forms.length; j++) wholeTokens.add(forms[j]);
  }
  const keywords = icon.keywords;
  const exactKeyword = new Map();
  for (let i = 0; i < keywords.length; i++) {
    const word = keywords[i];
    if (!exactKeyword.has(word)) exactKeyword.set(word, i);
  }
  const catLower = icon.category.toLowerCase();
  const groupSet = new Set(catLower.split(/[^a-z0-9]+/));
  meta = {
    icon,
    name,
    tokens,
    tokenSet,
    firstToken,
    firstSingulars,
    wholeTokens,
    keywords,
    exactKeyword,
    catLower,
    groupSet,
  };
  iconMetaCache.set(icon, meta);
  return meta;
}

function termScoreMeta(meta, term) {
  const { name, tokens, keywords } = meta;
  if (name === term) return 100;
  if (
    (name.length > term.length &&
      name.charCodeAt(term.length) === 45 &&
      name.startsWith(term)) ||
    meta.firstToken === term ||
    (meta.firstSingulars.length > 0 && meta.firstSingulars.includes(term))
  )
    return 80;
  if (meta.wholeTokens.has(term)) return 70;
  const exact = meta.exactKeyword.get(term);
  if (exact !== undefined) return 45 - (exact < 9 ? exact : 9);
  if (meta.groupSet.has(term)) return 35;
  if (name.startsWith(term)) return 34;
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].startsWith(term)) return 33;
  }
  if ((term.length > 3 || term.includes("-")) && name.includes(term)) return 32;
  for (let i = 0; i < keywords.length; i++) {
    if (keywords[i].startsWith(term)) return 25 - (i < 9 ? i : 9);
  }
  if (meta.catLower.includes(term)) return 15;
  return 0;
}

function singularScoreMeta(meta, form) {
  if (meta.name === form) return 25;
  if (meta.tokenSet.has(form)) return 23;
  const exact = meta.exactKeyword.get(form);
  if (exact !== undefined) return 20 - (exact < 9 ? exact : 9);
  if (meta.groupSet.has(form)) return 10;
  return 0;
}

function scoreMetaTerm(meta, term, forms) {
  let best = termScoreMeta(meta, term);
  for (let i = 0; i < forms.length; i++) {
    const s = singularScoreMeta(meta, forms[i]);
    if (s > best) best = s;
  }
  return best;
}

export function scoreIcon(icon, terms) {
  const meta = getIconMeta(icon);
  let total = 0;
  for (let i = 0; i < terms.length; i++) {
    const term = terms[i];
    const best = scoreMetaTerm(meta, term, singulars(term));
    if (!best) return 0;
    total += best;
  }
  return total;
}

const seenArrays = new WeakSet();
const searchIndexes = new WeakMap();

function getIndex(icons, force = false) {
  let index = searchIndexes.get(icons);
  if (index) return index;
  if (!force) {
    if (!seenArrays.has(icons)) {
      seenArrays.add(icons);
      return null;
    }
  }
  const n = icons.length;
  const metas = new Array(n);
  const asciiBigrams = new Array(16384);
  const extraBigrams = new Map();
  const stamp = new Uint32Array(16384);
  let extraSeen = null;

  const addString = (str, id, currentStamp) => {
    const len = str.length;
    if (len < 2) return;
    let prev = str.charCodeAt(0);
    for (let j = 1; j < len; j++) {
      const cur = str.charCodeAt(j);
      if (prev < 128 && cur < 128) {
        const code = (prev << 7) | cur;
        if (stamp[code] !== currentStamp) {
          stamp[code] = currentStamp;
          const list = asciiBigrams[code];
          if (list === undefined) asciiBigrams[code] = [id];
          else list.push(id);
        }
      } else {
        const key = str.slice(j - 1, j + 1);
        if (!extraSeen) extraSeen = new Set();
        if (!extraSeen.has(key)) {
          extraSeen.add(key);
          const list = extraBigrams.get(key);
          if (list === undefined) extraBigrams.set(key, [id]);
          else list.push(id);
        }
      }
      prev = cur;
    }
  };

  for (let i = 0; i < n; i++) {
    const meta = getIconMeta(icons[i]);
    metas[i] = meta;
    const currentStamp = i + 1;
    if (extraSeen) extraSeen.clear();
    addString(meta.name, i, currentStamp);
    addString(meta.catLower, i, currentStamp);
    const { keywords, tokens } = meta;
    for (let k = 0; k < keywords.length; k++)
      addString(keywords[k], i, currentStamp);
    for (let k = 0; k < tokens.length; k++) {
      const forms = singulars(tokens[k]);
      for (let f = 0; f < forms.length; f++)
        addString(forms[f], i, currentStamp);
    }
  }

  index = { metas, asciiBigrams, extraBigrams };
  searchIndexes.set(icons, index);
  return index;
}

function bigramList(index, str, pos) {
  const c0 = str.charCodeAt(pos);
  const c1 = str.charCodeAt(pos + 1);
  if (c0 < 128 && c1 < 128) return index.asciiBigrams[(c0 << 7) | c1];
  return index.extraBigrams.get(str.slice(pos, pos + 2));
}

function intersectSorted(a, b) {
  const out = [];
  let i = 0;
  let j = 0;
  const al = a.length;
  const bl = b.length;
  while (i < al && j < bl) {
    const av = a[i];
    const bv = b[j];
    if (av === bv) {
      out.push(av);
      i++;
      j++;
    } else if (av < bv) {
      i++;
    } else {
      j++;
    }
  }
  return out;
}

function unionSorted(a, b) {
  const out = [];
  let i = 0;
  let j = 0;
  const al = a.length;
  const bl = b.length;
  while (i < al && j < bl) {
    const av = a[i];
    const bv = b[j];
    if (av === bv) {
      out.push(av);
      i++;
      j++;
    } else if (av < bv) {
      out.push(av);
      i++;
    } else {
      out.push(bv);
      j++;
    }
  }
  while (i < al) out.push(a[i++]);
  while (j < bl) out.push(b[j++]);
  return out;
}

function candidatesForString(index, str) {
  const len = str.length;
  if (len < 2) return null;
  const best = bigramList(index, str, 0);
  if (!best) return EMPTY;
  if (len === 2) return best;
  const last = bigramList(index, str, len - 2);
  if (!last) return EMPTY;
  if (len <= 4) {
    const mid = len === 3 ? bigramList(index, str, 1) : null;
    if (len === 3 && !mid) return EMPTY;
    let res =
      best.length <= last.length
        ? intersectSorted(best, last)
        : intersectSorted(last, best);
    if (mid && res.length) res = intersectSorted(res, mid);
    return res;
  }
  const lists = [best, last];
  for (let p = 2; p < len - 2; p += 2) {
    const list = bigramList(index, str, p);
    if (!list) return EMPTY;
    lists.push(list);
  }
  lists.sort((a, b) => a.length - b.length);
  let res = lists[0];
  for (let i = 1; i < lists.length && res.length; i++) {
    res = intersectSorted(res, lists[i]);
  }
  return res;
}

function candidatesForTerm(index, term, forms) {
  let cands = candidatesForString(index, term);
  if (cands === null) return null;
  for (let i = 0; i < forms.length; i++) {
    const extra = candidatesForString(index, forms[i]);
    if (extra === null) return null;
    if (extra.length) {
      cands = cands.length ? unionSorted(cands, extra) : extra;
    }
  }
  return cands;
}

function rankIcons(icons, terms) {
  const tLen = terms.length;
  if (tLen === 0) return [];
  const allForms = new Array(tLen);
  for (let i = 0; i < tLen; i++) allForms[i] = singulars(terms[i]);

  const index = getIndex(icons);
  let pool;
  if (index) {
    let cands = null;
    for (let i = 0; i < tLen; i++) {
      const list = candidatesForTerm(index, terms[i], allForms[i]);
      if (list !== null) {
        if (list.length === 0) return [];
        cands = cands === null ? list : intersectSorted(cands, list);
        if (cands.length === 0) return [];
      }
    }
    pool = cands ? cands.map((id) => index.metas[id]) : index.metas;
  } else {
    pool = icons.map(getIconMeta);
  }

  const scored = [];
  for (let i = 0; i < pool.length; i++) {
    const meta = pool[i];
    let total = 0;
    for (let t = 0; t < tLen; t++) {
      const best = scoreMetaTerm(meta, terms[t], allForms[t]);
      if (!best) {
        total = 0;
        break;
      }
      total += best;
    }
    if (total) scored.push({ icon: meta.icon, rank: total });
  }

  scored.sort(
    (a, b) =>
      b.rank - a.rank ||
      a.icon.name.length - b.icon.name.length ||
      a.icon.name.localeCompare(b.icon.name),
  );
  const result = new Array(scored.length);
  for (let i = 0; i < scored.length; i++) result[i] = scored[i].icon;
  return result;
}

function hasAnyMatch(icons, term) {
  const forms = singulars(term);
  const index = getIndex(icons);
  if (index) {
    const cands = candidatesForTerm(index, term, forms);
    const { metas } = index;
    if (cands !== null) {
      for (let i = 0; i < cands.length; i++) {
        if (scoreMetaTerm(metas[cands[i]], term, forms)) return true;
      }
      return false;
    }
    for (let i = 0; i < metas.length; i++) {
      if (scoreMetaTerm(metas[i], term, forms)) return true;
    }
    return false;
  }
  for (let i = 0; i < icons.length; i++) {
    if (scoreMetaTerm(getIconMeta(icons[i]), term, forms)) return true;
  }
  return false;
}

function rankHyphenated(icons, terms) {
  const found = rankIcons(icons, terms);
  if (found.length || !terms.some((term) => term.includes("-")))
    return { found, terms };
  const parts = terms.flatMap((term) => term.split("-")).filter(Boolean);
  return { found: rankIcons(icons, parts), terms: parts };
}

export function matchIcons(icons, query) {
  return rankHyphenated(icons, searchTerms(query)).found;
}

const vocabularies = new WeakMap();

function vocabulary(icons) {
  const cached = vocabularies.get(icons);
  if (cached) return cached;
  const uses = new Map();
  const seen = new Set();
  for (let i = 0; i < icons.length; i++) {
    const meta = getIconMeta(icons[i]);
    seen.clear();
    seen.add(meta.name);
    for (let j = 0; j < meta.tokens.length; j++) seen.add(meta.tokens[j]);
    for (let j = 0; j < meta.keywords.length; j++) seen.add(meta.keywords[j]);
    for (const g of meta.groupSet) seen.add(g);
    for (const word of seen) {
      if (word) uses.set(word, (uses.get(word) ?? 0) + 1);
    }
  }
  const byLength = new Map();
  for (const [word, count] of uses) {
    const len = word.length;
    let bucket = byLength.get(len);
    if (!bucket) {
      bucket = [];
      byLength.set(len, bucket);
    }
    bucket.push({ word, uses: count });
  }
  vocabularies.set(icons, byLength);
  return byLength;
}

const HAS_SURROGATE = /[\uD800-\uDFFF]/;

function sameLenTypo(a, b, allowSub, hasSurrogate) {
  if (hasSurrogate) {
    const diff = [...a].flatMap((char, k) => (char === b[k] ? [] : [k]));
    if (diff.length === 1) return allowSub;
    return (
      diff.length === 2 &&
      diff[1] === diff[0] + 1 &&
      a[diff[0]] === b[diff[1]] &&
      a[diff[1]] === b[diff[0]]
    );
  }
  const len = a.length;
  let d0 = -1;
  let d1 = -1;
  for (let k = 0; k < len; k++) {
    if (a.charCodeAt(k) !== b.charCodeAt(k)) {
      if (d0 === -1) d0 = k;
      else if (d1 === -1) d1 = k;
      else return false;
    }
  }
  if (d1 === -1) return allowSub && d0 !== -1;
  return (
    d1 === d0 + 1 &&
    a.charCodeAt(d0) === b.charCodeAt(d1) &&
    a.charCodeAt(d1) === b.charCodeAt(d0)
  );
}

function missingOne(term, word) {
  const len = term.length;
  let k = 0;
  while (k < len && term.charCodeAt(k) === word.charCodeAt(k)) k++;
  for (let i = k; i < len; i++) {
    if (term.charCodeAt(i) !== word.charCodeAt(i + 1)) return false;
  }
  return true;
}

function closestWord(byLength, term) {
  const len = term.length;
  if (len < 4) return null;
  let best = null;
  let bestUses = 0;
  const allowSub = len >= 8;
  const hasSurrogate = HAS_SURROGATE.test(term);

  const same = byLength.get(len);
  if (same) {
    for (let i = 0; i < same.length; i++) {
      const { word, uses } = same[i];
      if (!sameLenTypo(term, word, allowSub, hasSurrogate)) continue;
      if (uses > bestUses || (uses === bestUses && word < best)) {
        best = word;
        bestUses = uses;
      }
    }
  }

  const longer = byLength.get(len + 1);
  if (longer) {
    for (let i = 0; i < longer.length; i++) {
      const { word, uses } = longer[i];
      if (!missingOne(term, word)) continue;
      if (uses > bestUses || (uses === bestUses && word < best)) {
        best = word;
        bestUses = uses;
      }
    }
  }

  return best;
}

export function matchIconsCorrected(icons, query) {
  const { found, terms } = rankHyphenated(icons, searchTerms(query));
  if (found.length)
    return { icons: found, corrected: [], query: terms.join(" ") };
  let words = null;
  const corrected = [];
  const fixed = terms.map((term) => {
    if (hasAnyMatch(icons, term)) return term;
    words ??= vocabulary(icons);
    const to = closestWord(words, term);
    if (to && !corrected.some((entry) => entry.from === term))
      corrected.push({ from: term, to });
    return to ?? term;
  });
  const again = corrected.length ? rankIcons(icons, fixed) : [];
  return again.length
    ? { icons: again, corrected, query: fixed.join(" ") }
    : { icons: [], corrected: [], query: terms.join(" ") };
}
