import { ACTIONS, FILLER, LOOSE, MEANINGS } from "./intent-list.js";
import { matchIconsCorrected, searchTerms, singulars } from "./search.js";

const LIMIT = 8;
const ROOM = 12;
const LONGEST = 5;

const words = (text) => text.split(/\s+/).filter(Boolean);
const rows = (text) => text.trim().split("\n");

const filler = new Set(words(FILLER));
const loose = new Set(words(LOOSE));
const ALONE_FIRST = new Set([
  "off",
  "no",
  "remove",
  "edit",
  "find",
  "lock",
  "unlock",
  "send",
  "download",
  "upload",
  "sync",
  "favorite",
  "pause",
  "play",
  "move",
  "copy",
  "disconnect",
  "show",
  "hide",
]);

const SPLIT_VERB =
  /\b(turn|switch|shut|power|bring|plug|lock|sign|log) ((?:[a-z0-9]+ ){0,2}[a-z0-9]+) (on|off|up|down)\b/;

export function intentWords(text) {
  return String(text)
    .toLowerCase()
    .replace(/\b(don|can|doesn|won|isn|didn|couldn)['’]?t\b/g, "not")
    .replace(/['’]/g, "")
    .replace(/\bto[ -]do\b/g, "todo")
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !filler.has(word))
    .join(" ")
    .replace(SPLIT_VERB, "$1 $3 $2")
    .split(" ")
    .filter(Boolean);
}

let list = null;

function phrases() {
  if (list) return list;
  const actions = new Map();
  const meanings = new Map();
  const known = new Set();
  const add = (map, names, entry) => {
    for (const name of names.split(",")) {
      const key = intentWords(name);
      for (const word of key) known.add(word);
      if (key.length) map.set(key.join(" "), entry);
    }
  };
  for (const row of rows(ACTIONS)) {
    const [id, names, parts, alone, not = ""] = row.split("|");
    add(actions, names, {
      id: id.trim(),
      parts: words(parts),
      alone: words(alone),
      not: new Set(words(not)),
    });
  }
  for (const row of rows(MEANINGS)) {
    const [names, stems] = row.split(":");
    if (stems) add(meanings, names, { stems: words(stems) });
  }
  const marks = new Set([...actions.values()].flatMap((entry) => entry.parts));
  list = { actions, meanings, known, marks };
  return list;
}

const lexicons = new WeakMap();

function lexicon(icons) {
  const cached = lexicons.get(icons);
  if (cached) return cached;
  const { marks } = phrases();
  const byWord = new Map();
  const byName = new Map();
  const byPrefix = new Map();
  const tailParts = new Map();
  const markedSet = new Set();
  const wholeWords = new Map();

  for (const icon of icons) {
    const name = icon.name;
    byName.set(name, icon);
    const parts = name.split("-");
    const tail = parts.slice(1);
    tailParts.set(icon, tail);
    if (tail.some((part) => marks.has(part))) markedSet.add(icon);

    const whole = new Set([name]);
    let prefix = parts[0];
    for (let k = 1; k < parts.length; k++) {
      const list = byPrefix.get(prefix);
      if (list) list.push(icon);
      else byPrefix.set(prefix, [icon]);
      whole.add(prefix);
      prefix = `${prefix}-${parts[k]}`;
    }

    const scores = new Map();
    icon.keywords.forEach((word, k) => {
      scores.set(word, 45 - Math.min(k, 9));
      whole.add(word);
    });
    parts.forEach((word, k) => {
      scores.set(word, Math.max(scores.get(word) ?? 0, k ? 70 : 80));
      whole.add(word);
      for (const form of singulars(word)) whole.add(form);
    });
    for (const group of icon.category.toLowerCase().split(/[^a-z0-9]+/)) {
      if (group) whole.add(group);
    }
    wholeWords.set(icon, whole);

    for (const [word, score] of scores) {
      const entry = { icon, score: name === word ? 100 : score };
      const list = byWord.get(word);
      if (list) list.push(entry);
      else byWord.set(word, [entry]);
    }
  }
  const built = { byWord, byName, byPrefix, tailParts, markedSet, wholeWords };
  lexicons.set(icons, built);
  return built;
}

function forms(word) {
  const found = [];
  const add = (...stems) => {
    for (const stem of stems) if (stem.length > 1) found.push(stem);
  };
  const undouble = (stem) =>
    /([^aeiou])\1$/.test(stem) ? [stem.slice(0, -1)] : [];
  if (word.endsWith("ies")) add(`${word.slice(0, -3)}y`);
  if (/(ss|x|z|ch|sh)es$/.test(word)) add(word.slice(0, -2));
  if (/[^su]s$/.test(word)) add(word.slice(0, -1));
  if (word.endsWith("ied")) add(`${word.slice(0, -3)}y`);
  if (word.endsWith("ed") && word.length > 4) {
    const stem = word.slice(0, -2);
    add(word.slice(0, -1), stem, ...undouble(stem));
  }
  if (word.endsWith("ing") && word.length > 5) {
    const stem = word.slice(0, -3);
    add(stem, `${stem}e`, ...undouble(stem));
  }
  add(`${word}s`);
  return found;
}

const wholeWord = (wholeWords, icon, term) => {
  const set = wholeWords.get(icon);
  if (set.has(term)) return true;
  const sing = term.replace(/([^su])s$/, "$1");
  return sing !== term && set.has(sing);
};

const compare = (a, b) =>
  a.rank - b.rank ||
  a.icon.name.length - b.icon.name.length ||
  a.icon.name.localeCompare(b.icon.name);

function family(icons, stems) {
  const { byName, byPrefix } = lexicon(icons);
  const found = new Map();
  for (let k = 0; k < stems.length; k++) {
    const stem = stems[k].replace("*", "");
    const own = byName.get(stem);
    if (own && !found.has(own)) found.set(own, { icon: own, rank: k * 10 });
    const children = byPrefix.get(stem);
    if (children) {
      const rank = k * 10 + 1;
      for (let i = 0; i < children.length; i++) {
        const icon = children[i];
        if (!found.has(icon)) found.set(icon, { icon, rank });
      }
    }
  }
  return found;
}

function free(icons, word) {
  const { byWord } = lexicon(icons);
  const form = [word, word.replace(/([^su])s$/, "$1"), `${word}s`].find(
    (entry) => byWord.has(entry),
  );
  if (!form) return null;
  return new Map(
    byWord
      .get(form)
      .map(({ icon, score }) => [icon, { icon, rank: 100 - score }]),
  );
}

function options(word, known) {
  const found = [word, ...forms(word)].filter((form) => known.has(form));
  return found.length ? found : [word];
}

function keys(terms) {
  return terms.reduce(
    (found, choices) =>
      found
        .flatMap((key) =>
          choices.map((choice) => (key ? `${key} ${choice}` : choice)),
        )
        .slice(0, 16),
    [""],
  );
}

function read(icons, query) {
  const terms = intentWords(query);
  const intent = parse(icons, terms);
  if (intent?.phrase) return intent;
  const firm = terms.filter((term) => !loose.has(term));
  if (!firm.length || firm.length === terms.length) return intent;
  const short = parse(icons, firm);
  return short?.phrase ? short : intent;
}

function parse(icons, terms) {
  const { actions, meanings, known } = phrases();
  const choices = terms.map((word) => options(word, known));
  const used = [];
  const things = [];
  for (let k = 0; k < terms.length; ) {
    let size = Math.min(LONGEST, terms.length - k);
    let hit = null;
    for (; size > 0 && !hit; size--) {
      const all = keys(choices.slice(k, k + size));
      const action = all.find((key) => actions.has(key));
      const meaning = all.find((key) => meanings.has(key));
      if (action && (!meaning || size < terms.length))
        hit = { size, action: actions.get(action) };
      else if (meaning) hit = { size, meaning: meanings.get(meaning) };
    }
    if (hit?.action) used.push(hit.action);
    else if (hit)
      things.push({
        stems: hit.meaning.stems.filter((stem) => !stem.endsWith("*")),
        pool: family(icons, hit.meaning.stems),
      });
    else if (!loose.has(terms[k]) && !/^\d+$/.test(terms[k])) {
      const pool = free(icons, terms[k]);
      if (!pool) return null;
      things.push({ pool });
    }
    k += hit?.size ?? 1;
    if (hit?.size === terms.length && hit.size > 1)
      return { used, things, phrase: true };
  }
  return { used, things };
}

function plain(icons, thing, not = new Set()) {
  const { byName, tailParts, markedSet } = lexicon(icons);
  const allowed = (icon) =>
    !not.size || !tailParts.get(icon).some((part) => not.has(part));
  if (thing.stems) {
    const own = thing.stems.flatMap((stem) => {
      const icon = byName.get(stem);
      if (icon) return [icon];
      return [...thing.pool.values()]
        .map((entry) => entry.icon)
        .filter((entry) => entry.name.startsWith(`${stem}-`));
    });
    return own.filter(allowed);
  }
  return [...thing.pool.values()]
    .filter(({ icon }) => allowed(icon) && !markedSet.has(icon))
    .sort(compare)
    .slice(0, 4)
    .map((entry) => entry.icon);
}

function marked(icons, things, action) {
  const { tailParts } = lexicon(icons);
  const found = [];
  things.forEach((thing, k) => {
    for (const { icon, rank } of thing.pool.values()) {
      const parts = tailParts.get(icon);
      const at = action.parts.findIndex((part) => parts.includes(part));
      if (at < 0 || parts.some((part) => action.not.has(part))) continue;
      let shared = 0;
      for (const other of things) if (other.pool.has(icon)) shared++;
      found.push({
        icon,
        rank:
          rank * 10 +
          at -
          (shared - 1) * 10000 +
          (things.length - 1 - k) * 1000,
      });
    }
  });
  return found.sort(compare).map((entry) => entry.icon);
}

function weave(lists) {
  const found = [];
  const longest = Math.max(0, ...lists.map((entry) => entry.length));
  for (let k = 0; k < longest; k++)
    for (const entry of lists) if (entry[k]) found.push(entry[k]);
  return found;
}

function suggest(icons, intent) {
  const { used, things } = intent;
  if (!used.length && !things.length) return [];
  if (things.length > 3) return [];
  const { byName, markedSet } = lexicon(icons);
  const alone = (action) =>
    action.alone.flatMap((name) => byName.get(name) ?? []);
  let found = [];
  if (!things.length) {
    const own = used.map((action) => ({
      stems: action.alone,
      pool: family(icons, action.alone),
    }));
    found = [
      ...used.flatMap((action, k) =>
        marked(
          icons,
          own.filter((_, n) => n !== k),
          action,
        ),
      ),
      ...weave(used.map(alone)),
    ];
  } else if (!used.length) {
    const shared = [...things[0].pool.values()]
      .filter(
        ({ icon }) =>
          !markedSet.has(icon) && things.every((thing) => thing.pool.has(icon)),
      )
      .sort(compare)
      .map((entry) => entry.icon);
    const unlisted = things.filter((thing) => !thing.stems).length;
    found =
      things.length === 1
        ? plain(icons, things[0])
        : unlisted > 1
          ? shared
          : [
              ...shared,
              ...weave(
                [...things].reverse().map((thing) => plain(icons, thing)),
              ),
            ];
  } else {
    const exact = used.flatMap((action) => marked(icons, things, action));
    if (exact.length) found = exact;
    else {
      const not = new Set(used.flatMap((action) => [...action.not]));
      const base = weave(
        [...things].reverse().map((thing) => plain(icons, thing, not)),
      );
      const lone = weave(used.map(alone)).slice(0, 2);
      const first = used.some((action) => ALONE_FIRST.has(action.id));
      found = weave(
        first ? [lone, base.slice(0, 3)] : [base.slice(0, 4), lone],
      );
    }
  }
  return [...new Set(found)].slice(0, LIMIT);
}

export function matchIntent(icons, query) {
  const found = matchIconsCorrected(icons, query);
  const named = intentWords(query).join("-") === found.icons[0]?.name;
  const intent = named ? null : read(icons, query);
  if (!intent) return { ...found, suggestions: [] };
  const terms = searchTerms(query);
  const meant = suggest(icons, intent);
  let hits = found.icons;
  if (intent.phrase) {
    const meantSet = new Set(meant);
    const { wholeWords } = lexicon(icons);
    hits = found.icons.filter(
      (icon) =>
        meantSet.has(icon) ||
        terms.every((term) => wholeWord(wholeWords, icon, term)),
    );
  }
  if (hits.length > ROOM) return { ...found, suggestions: [] };
  const hitSet = new Set(hits);
  const suggestions = meant.filter((icon) => !hitSet.has(icon));
  if (hits.length) return { ...found, icons: hits, suggestions };
  if (!suggestions.length) return { ...found, suggestions };
  return { icons: [], corrected: [], query: found.query, suggestions };
}
