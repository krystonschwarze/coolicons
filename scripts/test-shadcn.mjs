import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { componentNames, mapping, replacement } from "../packages/cli/dist/migrate/transform.mjs";
import { root, VARIANTS } from "./icons.mjs";

for (const variant of VARIANTS) {
  const components = componentNames(path.join(root, "packages/react/dist", variant, "index.js"));
  for (const name of Object.keys(mapping)) {
    const target = replacement(name);
    assert.ok(components.has(target), `${name} to ${target} in ${variant}`);
    assert.equal(replacement(`${name}Icon`), target);
    assert.equal(replacement(`Lucide${name}`), target);
  }
}
const dir = mkdtempSync(path.join(root, ".test-shadcn-"));
try {
  const run = (...args) => spawnSync(process.execPath, [path.join(root, "packages/cli/dist/cli.js"), "shadcn", ...args], { cwd: dir, encoding: "utf8" });
  const file = path.join(dir, "view.tsx");
  const config = path.join(dir, "components.json");
  const original = 'import { XIcon, Home as Start, ArchiveX, Camera } from "lucide-react";\nexport const View = () => <><XIcon/><Start/><ArchiveX/><Camera nonScalingStroke/></>;\n';
  writeFileSync(file, original);
  writeFileSync(config, '{"iconLibrary":"lucide"}');
  const preview = run();
  assert.equal(preview.status, 0, preview.stderr);
  assert.match(preview.stdout, /CloseIcon, HouseIcon as Start/);
  assert.equal(readFileSync(file, "utf8"), original);
  assert.equal(run("--check").status, 1);
  assert.equal(run("--write").status, 2);
  assert.equal(readFileSync(file, "utf8"), original);
  const write = run("--write", "--force", "--json");
  assert.equal(write.status, 0, write.stderr);
  assert.equal(JSON.parse(write.stdout).skipped.length, 2);
  assert.equal(readFileSync(file, "utf8"), 'import { ArchiveX, Camera } from "lucide-react";\nimport { CloseIcon, HouseIcon as Start } from "@coolicons/react";\nexport const View = () => <><CloseIcon/><Start/><ArchiveX/><Camera nonScalingStroke/></>;\n');
  assert.equal(readFileSync(config, "utf8"), '{"iconLibrary":"lucide"}');
  assert.equal(run("--check").status, 0);

  // Unchanged last line without a trailing newline prints the marker once, not twice.
  const noEol = path.join(dir, "noeol.tsx");
  const noEolOriginal = 'import { Home } from "lucide-react";\nexport const A = () => <Home/>;\n// tail';
  writeFileSync(noEol, noEolOriginal);
  const noEolDiff = run("noeol.tsx");
  assert.equal(noEolDiff.status, 0);
  assert.equal(noEolDiff.stdout.match(/\\ No newline at end of file/g)?.length, 1);

  // Broken @coolicons/react-only file must fail and block --write on sibling files.
  const broken = path.join(dir, "broken.tsx");
  writeFileSync(broken, 'import { House } from "@coolicons/react/fill/round";\nexport const = ;');
  assert.equal(run("--write", "--force").status, 2);
  assert.equal(readFileSync(noEol, "utf8"), noEolOriginal);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// Git cleanliness checks in a standalone repo (clean write, modified, ignored, renamed).
const repo = mkdtempSync(path.join(os.tmpdir(), "coolicons-shadcn-git-"));
try {
  const git = (...args) => execFileSync("git", args, { cwd: repo, encoding: "utf8" });
  const run = (...args) => spawnSync(process.execPath, [path.join(root, "packages/cli/dist/cli.js"), "shadcn", ...args], { cwd: repo, encoding: "utf8" });
  git("init", "-q");
  git("config", "user.email", "test@example.com");
  git("config", "user.name", "Test");
  mkdirSync(path.join(repo, "node_modules/@coolicons"), { recursive: true });
  symlinkSync(path.join(root, "packages/react"), path.join(repo, "node_modules/@coolicons/react"));
  writeFileSync(path.join(repo, ".gitignore"), "node_modules/\nignored.tsx\n");
  writeFileSync(path.join(repo, "clean.tsx"), 'import { Home } from "lucide-react";\nexport const C = () => <Home/>;\n');
  writeFileSync(path.join(repo, "ignored.tsx"), 'import { Home } from "lucide-react";\nexport const I = () => <Home/>;\n');
  git("add", ".gitignore", "clean.tsx");
  git("commit", "-q", "-m", "init");
  // Ignored file passed directly is refused without --force.
  assert.equal(run("ignored.tsx", "--write").status, 2);
  // Staged rename is refused without --force.
  git("mv", "clean.tsx", "renamed.tsx");
  assert.equal(run("renamed.tsx", "--write").status, 2);
  git("commit", "-q", "-m", "rename");
  // Clean committed file succeeds with --write without --force.
  assert.equal(run("renamed.tsx", "--write").status, 0);
  assert.match(readFileSync(path.join(repo, "renamed.tsx"), "utf8"), /from "@coolicons\/react"/);
  // Modified file is refused without --force.
  writeFileSync(path.join(repo, "renamed.tsx"), 'import { Home } from "lucide-react";\nexport const C = () => <Home/>;\n// dirty\n');
  assert.equal(run("renamed.tsx", "--write").status, 2);
} finally {
  rmSync(repo, { recursive: true, force: true });
}
console.log("shadcn migration matches all React exports and keeps unresolved Lucide imports");
