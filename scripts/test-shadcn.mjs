import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log("shadcn migration matches all React exports and keeps unresolved Lucide imports");
