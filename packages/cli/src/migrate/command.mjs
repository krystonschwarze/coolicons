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
import { componentNames, convert, variantsIn } from "./transform.mjs";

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
  for (const { source, file } of files)
    for (const key of variantsIn(source, file)) {
      paths.set(key, (paths.get(key) ?? 0) + 1);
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

function diff({ file, code, name }) {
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

function apply(files, force, entry) {
  const components = new Map();
  for (const { file, source, name, changes } of files) {
    if (
      realpathSync(file) !== file ||
      lstatSync(file).nlink !== 1 ||
      readFileSync(file, "utf8") !== source
    )
      throw new Error(`File changed or linked: ${name}`);
    if (!force) {
      const cwd = path.dirname(file);
      if (git(cwd, ["rev-parse", "--is-inside-work-tree"]).status !== 0)
        throw new Error(
          `No Git history for ${name}. Review the diff and use --write --force to continue.`,
        );
      const state = git(cwd, [
        "status",
        "--porcelain",
        "--untracked-files=all",
        "--ignored",
        "--",
        path.basename(file),
      ]);
      if (state.status !== 0 || state.stdout.trim())
        throw new Error(
          `Uncommitted file: ${name}. Commit first or use --write --force.`,
        );
    }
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
      const { code, changes, skipped: left } = convert(f.source, f.file, entry);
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
