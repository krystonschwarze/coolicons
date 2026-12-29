import { spawnSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";
import {
  componentNames,
  convert,
  syntax,
  variantsFromAst,
} from "./transform.mjs";

const HELP = [
  "Preview or apply reviewed Lucide replacements in a React project.",
  "",
  "coolicons shadcn [path] [--cwd <dir>] [--style <style>] [--radius <radius>]",
  "  --dry-run  Show the proposed changes without writing (default)",
  "  --write    Apply reviewed replacements. Leave components.json and dependencies alone.",
  "  --force    Allow --write on uncommitted files",
  "  --check    Exit 1 for pending migrations, 2 for errors",
  "  --json     Report changes, locations and unresolved names as JSON",
  "  --style    line, duocolor, duotone, fill or bulk",
  "  --radius   sharp, regular or round",
  "",
  "Install @coolicons/react in the target project. Run again after shadcn add.",
].join("\n");
const excluded = new Set([
  "node_modules",
  "dist",
  "out",
  "build",
  "vendor",
  "coverage",
  "target",
]);
const git = (cwd, args, input) =>
  spawnSync("git", ["--literal-pathspecs", ...args], {
    cwd,
    input,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
const codeFile = (name) =>
  /\.[cm]?[jt]sx?$/i.test(name) && !/\.d\.[cm]?ts$/i.test(name);
const allowed = (name) => !name.startsWith(".") && !excluded.has(name);

function sources(target) {
  if (lstatSync(target).isFile()) {
    if (!codeFile(target))
      throw new Error("Choose a JavaScript or TypeScript source file.");
    return [target];
  }
  const repo = git(target, ["rev-parse", "--is-inside-work-tree"]);
  if (repo.status === 0 && repo.stdout.trim() === "true") {
    const listed = git(target, [
      "ls-files",
      "-co",
      "--exclude-standard",
      "-z",
      "--",
      ".",
    ]);
    if (listed.status !== 0) throw new Error("Cannot list Git files.");
    return [
      ...new Set(
        listed.stdout
          .split("\0")
          .filter((n) => n && codeFile(n) && n.split("/").every(allowed))
          .map((n) => path.join(target, n))
          .filter(
            (f) =>
              existsSync(f) && lstatSync(f).isFile() && realpathSync(f) === f,
          ),
      ),
    ].sort();
  }
  const visit = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
      if (!allowed(item.name) || item.isSymbolicLink()) return [];
      const file = path.join(dir, item.name);
      if (item.isDirectory()) return visit(file);
      return item.isFile() && codeFile(file) ? [file] : [];
    });
  return visit(target).sort();
}

function destination(files, flags) {
  const paths = new Map();
  for (const item of files) {
    if (!item.source.includes("@coolicons/react")) continue;
    try {
      const ast = syntax(item.source, item.file);
      item.ast = ast;
      for (const key of variantsFromAst(ast)) {
        paths.set(key, (paths.get(key) ?? 0) + 1);
      }
    } catch (error) {
      item.error = error;
    }
  }
  const [common] = [...paths].sort((a, b) => b[1] - a[1]);
  const [s, r] = (common?.[0] ?? "line/regular").split("/");
  const style = flags.style ?? s,
    radius = flags.radius ?? r;
  if (!["line", "duocolor", "duotone", "fill", "bulk"].includes(style))
    throw new Error("Unknown icon style.");
  if (!["sharp", "regular", "round"].includes(radius))
    throw new Error("Unknown corner radius.");
  return {
    entry: `@coolicons/react${style === "line" && radius === "regular" ? "" : `/${style}/${radius}`}`,
    mixed: paths.size > 1,
  };
}

function splitLines(text) {
  if (!text) return [];
  const eol = text.endsWith("\n");
  const lines = (eol ? text.slice(0, -1) : text).split("\n");
  if (!eol) lines[lines.length - 1] += "\n\\ No newline at end of file";
  return lines;
}

function myersOps(a, b, maxD = 1024) {
  const n = a.length;
  const m = b.length;
  const limit = Math.min(n + m, maxD);
  const offset = limit;
  const v = new Int32Array(2 * limit + 1);
  const trace = [];
  for (let d = 0; d <= limit; d++) {
    trace.push(v.slice());
    for (let k = -d; k <= d; k += 2) {
      let x;
      if (k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1])) {
        x = v[offset + k + 1];
      } else {
        x = v[offset + k - 1] + 1;
      }
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x++;
        y++;
      }
      v[offset + k] = x;
      if (x >= n && y >= m) {
        const ops = [];
        let cx = n;
        let cy = m;
        for (let step = d; step > 0; step--) {
          const prev = trace[step];
          const ck = cx - cy;
          const prevK =
            ck === -step ||
            (ck !== step && prev[offset + ck - 1] < prev[offset + ck + 1])
              ? ck + 1
              : ck - 1;
          const prevX = prev[offset + prevK];
          const prevY = prevX - prevK;
          while (cx > prevX && cy > prevY) {
            ops.push({ type: " ", line: a[cx - 1] });
            cx--;
            cy--;
          }
          if (cx === prevX) {
            ops.push({ type: "+", line: b[cy - 1] });
            cy--;
          } else {
            ops.push({ type: "-", line: a[cx - 1] });
            cx--;
          }
        }
        while (cx > 0 && cy > 0) {
          ops.push({ type: " ", line: a[cx - 1] });
          cx--;
          cy--;
        }
        ops.reverse();
        return ops;
      }
    }
  }
  return null;
}

function diff({ file, source, code, name }) {
  const aLines = splitLines(source);
  const bLines = splitLines(code);
  let prefix = 0;
  const minLen = Math.min(aLines.length, bLines.length);
  while (prefix < minLen && aLines[prefix] === bLines[prefix]) prefix++;
  let suffix = 0;
  while (
    suffix < minLen - prefix &&
    aLines[aLines.length - 1 - suffix] === bLines[bLines.length - 1 - suffix]
  )
    suffix++;

  const midOps = myersOps(
    aLines.slice(prefix, aLines.length - suffix),
    bLines.slice(prefix, bLines.length - suffix),
  );
  if (!midOps) {
    const out = git(
      path.dirname(file),
      [
        "diff",
        "--no-index",
        "--no-ext-diff",
        "--no-color",
        "--",
        path.basename(file),
        "-",
      ],
      code,
    );
    const marker = out.stdout?.indexOf("@@ ");
    if (out.status === 1 && marker >= 0)
      return `--- a/${name}\n+++ b/${name}\n${out.stdout.slice(marker).trimEnd()}`;
    return `${name}\n${code}`;
  }

  const ops = [];
  for (let i = 0; i < prefix; i++) ops.push({ type: " ", line: aLines[i] });
  for (let i = 0; i < midOps.length; i++) ops.push(midOps[i]);
  for (let i = aLines.length - suffix; i < aLines.length; i++)
    ops.push({ type: " ", line: aLines[i] });

  const CONTEXT = 3;
  const changes = [];
  for (let i = 0; i < ops.length; i++) if (ops[i].type !== " ") changes.push(i);
  if (!changes.length) return `${name}\n${code}`;

  const hunks = [];
  let gStart = Math.max(0, changes[0] - CONTEXT);
  let gEnd = Math.min(ops.length - 1, changes[0] + CONTEXT);
  for (let i = 1; i < changes.length; i++) {
    const s = Math.max(0, changes[i] - CONTEXT);
    const e = Math.min(ops.length - 1, changes[i] + CONTEXT);
    if (s <= gEnd + 1) gEnd = Math.max(gEnd, e);
    else {
      hunks.push([gStart, gEnd]);
      gStart = s;
      gEnd = e;
    }
  }
  hunks.push([gStart, gEnd]);

  const aIdx = new Int32Array(ops.length + 1);
  const bIdx = new Int32Array(ops.length + 1);
  let ai = 1;
  let bi = 1;
  for (let i = 0; i < ops.length; i++) {
    aIdx[i] = ai;
    bIdx[i] = bi;
    if (ops[i].type !== "+") ai++;
    if (ops[i].type !== "-") bi++;
  }
  aIdx[ops.length] = ai;
  bIdx[ops.length] = bi;

  const out = [`--- a/${name}`, `+++ b/${name}`];
  const fmt = (start, count) =>
    count === 1 ? `${start}` : `${count === 0 ? start - 1 : start},${count}`;
  for (const [hs, he] of hunks) {
    let aCount = 0;
    let bCount = 0;
    for (let i = hs; i <= he; i++) {
      if (ops[i].type !== "+") aCount++;
      if (ops[i].type !== "-") bCount++;
    }
    out.push(`@@ -${fmt(aIdx[hs], aCount)} +${fmt(bIdx[hs], bCount)} @@`);
    for (let i = hs; i <= he; i++) out.push(`${ops[i].type}${ops[i].line}`);
  }
  return out.join("\n");
}

function repoDirtyPaths(rootDir, relPaths) {
  const dirty = new Set();
  const MAX_ARGS_LEN = 24000;
  let chunk = [];
  let chunkLen = 0;
  const flush = () => {
    if (!chunk.length) return true;
    const state = git(rootDir, [
      "status",
      "--porcelain",
      "-z",
      "--untracked-files=all",
      "--ignored",
      "--",
      ...chunk,
    ]);
    chunk = [];
    chunkLen = 0;
    if (state.status !== 0) return false;
    const entries = state.stdout.split("\0");
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (!entry) continue;
      const x = entry[0];
      const y = entry[1];
      dirty.add(entry.slice(3));
      if (x === "R" || x === "C" || y === "R" || y === "C") i++;
    }
    return true;
  };
  for (const rel of relPaths) {
    if (chunk.length && chunkLen + rel.length + 1 > MAX_ARGS_LEN) {
      if (!flush()) return null;
    }
    chunk.push(rel);
    chunkLen += rel.length + 1;
  }
  return flush() ? dirty : null;
}

function apply(files, force, entry) {
  const components = new Map();
  const repoRoots = new Map();
  const findRepoRoot = (dir) => {
    if (repoRoots.has(dir)) return repoRoots.get(dir);
    let cur = dir;
    while (true) {
      if (repoRoots.has(cur)) {
        const found = repoRoots.get(cur);
        repoRoots.set(dir, found);
        return found;
      }
      if (existsSync(path.join(cur, ".git"))) {
        const rev = git(dir, ["rev-parse", "--show-toplevel"]);
        const top = rev.status === 0 ? realpathSync(rev.stdout.trim()) : null;
        repoRoots.set(dir, top);
        if (top) repoRoots.set(top, top);
        return top;
      }
      const parent = path.dirname(cur);
      if (parent === cur) {
        // Fallback for GIT_DIR / GIT_WORK_TREE without a .git entry on disk.
        const rev = git(dir, ["rev-parse", "--show-toplevel"]);
        const top = rev.status === 0 ? realpathSync(rev.stdout.trim()) : null;
        repoRoots.set(dir, top);
        return top;
      }
      cur = parent;
    }
  };

  // Pre-resolve repo roots and batch git status strictly for the target files.
  const fileMeta = files.map((item) => {
    if (
      realpathSync(item.file) !== item.file ||
      lstatSync(item.file).nlink !== 1 ||
      readFileSync(item.file, "utf8") !== item.source
    )
      throw new Error(`File changed or linked: ${item.name}`);
    if (force) return { item, top: null, rel: null };
    const top = findRepoRoot(path.dirname(item.file));
    if (!top)
      throw new Error(
        `No Git history for ${item.name}. Review the diff and use --write --force to continue.`,
      );
    const rel = path.relative(top, item.file).split(path.sep).join("/");
    return { item, top, rel };
  });

  if (!force) {
    const byRoot = new Map();
    for (const { top, rel } of fileMeta) {
      const list = byRoot.get(top);
      if (list) list.push(rel);
      else byRoot.set(top, [rel]);
    }
    const dirtyByRoot = new Map();
    for (const [top, rels] of byRoot) {
      dirtyByRoot.set(top, repoDirtyPaths(top, rels));
    }
    for (const { item, top, rel } of fileMeta) {
      const dirty = dirtyByRoot.get(top);
      if (!dirty || dirty.has(rel))
        throw new Error(
          `Uncommitted file: ${item.name}. Commit first or use --write --force.`,
        );
    }
  }

  for (const { item } of fileMeta) {
    const { file, name, changes } = item;
    let resolved;
    try {
      resolved = createRequire(file).resolve(entry);
    } catch {
      throw new Error(
        `Cannot resolve ${entry} from ${name}. Install @coolicons/react before writing.`,
      );
    }
    if (!components.has(resolved))
      components.set(resolved, componentNames(resolved));
    for (const { target } of changes) {
      if (target.endsWith("Icon") && !components.get(resolved).has(target))
        throw new Error(
          `${entry} does not export ${target} for ${name}. Update @coolicons/react before writing.`,
        );
    }
  }
  const written = [];
  try {
    for (const f of files) {
      written.push(f);
      writeFileSync(f.file, f.code);
    }
  } catch (error) {
    for (const f of written.reverse()) writeFileSync(f.file, f.source);
    throw error;
  }
}

export function migrate(args, print = console.log) {
  const flag = { type: "boolean" },
    value = { type: "string" };
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      write: flag,
      "dry-run": flag,
      check: flag,
      force: flag,
      json: flag,
      help: { ...flag, short: "h" },
      cwd: value,
      style: { ...value, short: "s" },
      radius: { ...value, short: "r" },
    },
  });
  if (values.help) {
    print(HELP);
    return 0;
  }
  if (positionals.length > 1)
    throw new Error("Choose a single project, folder or file.");
  if (
    [values.write, values.check, values["dry-run"]].filter(Boolean).length >
      1 ||
    (values.force && !values.write)
  )
    throw new Error(
      "Choose --dry-run, --check or --write. Only --write accepts --force.",
    );
  const root = realpathSync(path.resolve(values.cwd ?? "."));
  const pathArg = path.resolve(root, positionals[0] ?? ".");
  if (lstatSync(pathArg).isSymbolicLink())
    throw new Error("Choose the original file or folder.");
  const target = realpathSync(pathArg);
  const files = sources(target).flatMap((file) => {
    const source = readFileSync(file, "utf8");
    if (
      !source.includes("lucide-react") &&
      !source.includes("@coolicons/react")
    )
      return [];
    if (source.includes("\u0000") || source.includes("\ufffd"))
      throw new Error(`Cannot read as UTF-8: ${file}`);
    return [{ file, name: path.relative(root, file), source }];
  });
  const { entry, mixed } = destination(files, values);
  const updates = [],
    skipped = [],
    errors = [];
  for (const f of files) {
    try {
      if (f.error) throw f.error;
      const { code, changes, skipped: left } = convert(f.source, f.file, entry, f.ast);
      skipped.push(...left.map((item) => ({ file: f.name, ...item })));
      if (code !== f.source) updates.push({ ...f, changes, code });
    } catch (error) {
      errors.push({ file: f.name, reason: error.message });
    }
  }
  const write = Boolean(values.write) && !errors.length;
  if (write) apply(updates, values.force, entry);
  const changes = updates.flatMap((f) =>
    f.changes.map((c) => ({ file: f.name, ...c })),
  );
  const summary = {
    mode: write ? "write" : values.check ? "check" : "dry-run",
    entry,
    mixed,
    files: updates.length,
    changes,
    skipped,
    errors,
  };
  if (values.json) print(JSON.stringify(summary, null, 2));
  else {
    if (!write && !values.check)
      for (const update of updates) print(diff(update));
    if (mixed) print(`Multiple coolicons variants found. Selected ${entry}.`);
    for (const o of skipped)
      print(`${o.file}:${o.line}  Kept ${o.source} (${o.reason})`);
    for (const e of errors) print(`${e.file}  ${e.reason}`);
    if (errors.length) print("Source errors. No files written.");
    print(
      `${(write ? "Switched " : "Would switch ") + changes.length} imports in ${updates.length} files to ${entry}.`,
    );
    if (changes.length)
      print(
        "Ensure @coolicons/react is installed. Keep lucide-react for any remaining imports.",
      );
  }
  return errors.length ? 2 : values.check && changes.length ? 1 : 0;
}

export function runMigration(args) {
  try {
    return migrate(args);
  } catch (e) {
    console.error(
      args.includes("--json")
        ? JSON.stringify({ error: e.message })
        : e.message,
    );
    return 2;
  }
}
