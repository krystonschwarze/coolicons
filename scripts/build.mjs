import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { cp, mkdir, readdir, readFile, rename, rm, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { sameArea } from "./coverage.mjs";
import { checkIndex, CLOSE, dataFile, fingerprint, iconsDir, loadIconsAsync, OPEN, RADII, root, STYLES, VARIANTS } from "./icons.mjs";

const SEARCH = ["search.js", "intent.js", "intent-list.js"];

const started = performance.now();
const license = path.join(root, "LICENSE");
if (!existsSync(license)) throw new Error("LICENSE is missing");

const only = process.argv.slice(2);
const { manifest, icons, byName } = await loadIconsAsync();
const index = checkIndex(manifest);

const sizeOf = (dir) =>
  readdirSync(dir, { recursive: true }).reduce((sum, file) => {
    const stat = statSync(path.join(dir, file));
    return stat.isFile() ? sum + stat.size : sum;
  }, 0);

const megabytes = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

async function runPool(items, fn, concurrency = 64) {
  let next = 0;
  const worker = async () => {
    while (next < items.length) await fn(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length || 1) }, worker));
}

async function swap(target, staged) {
  await rm(target, { recursive: true, force: true });
  await rename(staged, target);
}

let cachedVariantChunks;
function getVariantChunks() {
  if (cachedVariantChunks) return cachedVariantChunks;
  cachedVariantChunks = VARIANTS.map((variant) => {
    const chunk = {};
    for (let i = 0; i < icons.length; i++) {
      const icon = icons[i];
      chunk[icon.name] = icon.files[variant].glyph;
    }
    const content = Buffer.from(JSON.stringify(chunk));
    return { file: `${variant.replace("/", "-")}.json`, content };
  });
  return cachedVariantChunks;
}

async function styleUpToDate(dir, style) {
  for (const radius of RADII) {
    const folder = path.join(dir, style, radius);
    let entries;
    try {
      entries = await readdir(folder);
    } catch {
      return false;
    }
    if (entries.length !== icons.length) return false;
    for (let i = 0; i < entries.length; i++) {
      const file = entries[i];
      if (!file.endsWith(".svg") || !byName.has(file.slice(0, -4))) return false;
    }
    const variant = `${style}/${radius}`;
    let valid = true;
    await runPool(
      icons,
      async (icon) => {
        if (!valid) return;
        try {
          const text = await readFile(path.join(folder, `${icon.name}.svg`), "utf8");
          if (fingerprint(text) !== icon.files[variant].hash) valid = false;
        } catch {
          valid = false;
        }
      },
      64,
    );
    if (!valid) return false;
  }
  return true;
}

async function buildSvg() {
  const dir = path.join(root, "packages/svg");
  const chunks = getVariantChunks();
  const data = path.join(dir, "data.tmp");

  await Promise.all([
    ...STYLES.map(async (style) => {
      if (await styleUpToDate(dir, style)) return;
      const staged = path.join(dir, `${style}.tmp`);
      await rm(staged, { recursive: true, force: true });
      await cp(path.join(iconsDir, "svg", style), staged, { recursive: true });
      await swap(path.join(dir, style), staged);
    }),
    (async () => {
      await rm(data, { recursive: true, force: true });
      await mkdir(data, { recursive: true });
      await Promise.all([
        ...chunks.map(({ file, content }) => writeFile(path.join(data, file), content)),
        cp(dataFile, path.join(data, "index.json")),
      ]);
      await swap(path.join(dir, "data"), data);
    })(),
  ]);

  // Write manifest.json and LICENSE only after every style and data directory is in place.
  await Promise.all([
    cp(path.join(iconsDir, "manifest.json"), path.join(dir, "manifest.json")),
    cp(license, path.join(dir, "LICENSE")),
  ]);

  let svgBytes = 0;
  const frameLen = OPEN.length - 1 + CLOSE.length;
  for (let i = 0; i < icons.length; i++) {
    const files = icons[i].files;
    for (let v = 0; v < VARIANTS.length; v++) {
      svgBytes += frameLen + Buffer.byteLength(files[VARIANTS[v]].glyph);
    }
  }
  const dataBytes = chunks.reduce((sum, { content }) => sum + content.length, 0) + statSync(dataFile).size;
  return `@coolicons/svg ${megabytes(svgBytes)}, data ${megabytes(dataBytes)}`;
}

const aliasNote = (icon) => (icon.aliasOf ? `/** Alias of {@link ${byName.get(icon.aliasOf).component}}. */\n` : "");

const META_TYPES = `import type { IconCategory, IconName } from "./names.js";

export type { IconCategory, IconName };

export interface IconMeta {
  name: IconName;
  category: IconCategory;
  aliasOf?: IconName;
  keywords: readonly string[];
  fillIsLine?: true;
}

export declare const icons: ReadonlyArray<IconMeta>;
`;

let meta;
function iconMeta() {
  if (meta) return meta;
  const keywords = new Map(index.icons.map((icon) => [icon.name, icon.keywords]));
  const fillIsLineCache = new Map();
  const fillIsLine = (icon) => {
    const key = icon.aliasOf ?? icon.name;
    let cached = fillIsLineCache.get(key);
    if (cached !== undefined) return cached;
    const base = icon.aliasOf ? byName.get(icon.aliasOf) : icon;
    cached = RADII.every((radius) => sameArea(base.files[`line/${radius}`].nodes, base.files[`fill/${radius}`].nodes, base.name));
    fillIsLineCache.set(key, cached);
    return cached;
  };
  meta = icons.map((icon) => ({
    name: icon.name,
    category: icon.category,
    ...(icon.aliasOf && { aliasOf: icon.aliasOf }),
    keywords: keywords.get(icon.name),
    ...(fillIsLine(icon) && { fillIsLine: true }),
  }));
  return meta;
}

let cachedComponentBundle;
function getComponentBundle() {
  if (cachedComponentBundle) return cachedComponentBundle;
  const modules = new Map();
  const moduleFiles = [];
  const ordered = [...icons.filter((icon) => !icon.aliasOf), ...icons.filter((icon) => icon.aliasOf)];
  for (const icon of ordered) {
    for (const variant of VARIANTS) {
      const { hash, nodes } = icon.files[variant];
      if (modules.has(hash)) continue;
      const file = `${icon.name}-${hash}.js`;
      modules.set(hash, file);
      const content = Buffer.from(`import { createIcon } from "../runtime.js";\n\nexport default /*#__PURE__*/ createIcon("${icon.component}", ${JSON.stringify(nodes)});\n`);
      moduleFiles.push({ rel: path.join("icons", file), content });
    }
  }

  const otherFiles = [];
  for (const variant of VARIANTS) {
    const js = icons.map(
      (icon) => `export { default as ${icon.component}, default as ${icon.component}Icon } from "../../icons/${modules.get(icon.files[variant].hash)}";`,
    );
    const dts = icons.map(
      (icon) =>
        `${aliasNote(icon)}export declare const ${icon.component}: IconComponent;\nexport declare const ${icon.component}Icon: IconComponent;`,
    );
    otherFiles.push({ rel: path.join(variant, "index.js"), content: Buffer.from(`${js.join("\n")}\n`) });
    otherFiles.push({
      rel: path.join(variant, "index.d.ts"),
      content: Buffer.from(`import type { IconComponent } from "../../types.js";\n\nexport type { IconComponent, IconProps, IconRadius, IconVariant } from "../../types.js";\n\n${dts.join("\n")}\n`),
    });
    const chunk = icons.map((icon) => `${JSON.stringify(icon.name)}:${JSON.stringify(icon.files[variant].nodes)}`);
    otherFiles.push({
      rel: path.join("data", `${variant.replace("/", "-")}.js`),
      content: Buffer.from(`export default {\n${chunk.join(",\n")}\n};\n`),
    });
  }

  const loaders = VARIANTS.map((variant) => `  "${variant}": () => import("./${variant.replace("/", "-")}.js"),`);
  otherFiles.push({ rel: path.join("data", "index.js"), content: Buffer.from(`export const loaders = {\n${loaders.join("\n")}\n};\n`) });
  otherFiles.push({ rel: "meta.js", content: Buffer.from(`export const icons = [\n${iconMeta().map((entry) => JSON.stringify(entry)).join(",\n")}\n];\n`) });

  const union = (values) => [...new Set(values)].map((value) => `  | ${JSON.stringify(value)}`).join("\n");
  otherFiles.push({
    rel: "names.d.ts",
    content: Buffer.from(`export type IconName =\n${union(icons.map((icon) => icon.name))};\n\nexport type IconCategory =\n${union(icons.map((icon) => icon.category).sort())};\n`),
  });
  otherFiles.push({ rel: "meta.d.ts", content: Buffer.from(META_TYPES) });

  const generatedBytes =
    moduleFiles.reduce((sum, f) => sum + f.content.length, 0) +
    otherFiles.reduce((sum, f) => sum + f.content.length, 0);
  cachedComponentBundle = { moduleFiles, otherFiles, moduleCount: modules.size, generatedBytes };
  return cachedComponentBundle;
}

async function buildComponents(framework) {
  const dir = path.join(root, "packages", framework);
  const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
  const expected = { ".": "line/regular", "./dynamic": "dynamic", "./meta": "meta" };
  for (const style of STYLES) {
    expected[`./${style}`] = `${style}/regular`;
    for (const radius of RADII) expected[`./${style}/${radius}`] = `${style}/${radius}`;
  }
  for (const [entry, target] of Object.entries(expected)) {
    const file = target.includes("/") ? `${target}/index` : target;
    const mapped = pkg.exports[entry];
    if (mapped?.types !== `./dist/${file}.d.ts` || mapped?.default !== `./dist/${file}.js`) throw new Error(`${pkg.name}: exports["${entry}"] should point at dist/${file}`);
  }
  const extra = Object.keys(pkg.exports).filter((entry) => !(entry in expected) && entry !== "./package.json");
  if (extra.length) throw new Error(`${pkg.name}: unexpected exports ${extra.join(", ")}`);

  const distDir = path.join(dir, "dist");
  const staged = path.join(dir, "dist.tmp");
  const { moduleFiles, otherFiles, moduleCount, generatedBytes } = getComponentBundle();

  await rm(staged, { recursive: true, force: true });
  await cp(path.join(dir, "src"), staged, { recursive: true });
  await Promise.all([
    mkdir(path.join(staged, "data"), { recursive: true }),
    ...VARIANTS.map((variant) => mkdir(path.join(staged, variant), { recursive: true })),
  ]);
  await runPool(otherFiles, ({ rel, content }) => writeFile(path.join(staged, rel), content), 32);

  // Verify existing module contents before touching dist/icons so edits,
  // generator changes, or truncated files are always rewritten.
  const existingIconsDir = path.join(distDir, "icons");
  const stagedIconsDir = path.join(staged, "icons");
  let existingNames = null;
  try {
    existingNames = new Set(await readdir(existingIconsDir));
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }

  if (existingNames) {
    const wantedNames = new Set();
    const toWrite = [];
    await runPool(
      moduleFiles,
      async (item) => {
        const base = path.basename(item.rel);
        wantedNames.add(base);
        if (!existingNames.has(base)) {
          toWrite.push(item);
          return;
        }
        try {
          const existing = await readFile(path.join(existingIconsDir, base));
          if (!existing.equals(item.content)) toWrite.push(item);
        } catch {
          toWrite.push(item);
        }
      },
      64,
    );
    const toDelete = [];
    for (const name of existingNames) {
      if (!wantedNames.has(name)) toDelete.push(name);
    }
    await rename(existingIconsDir, stagedIconsDir);
    if (toWrite.length) await runPool(toWrite, ({ rel, content }) => writeFile(path.join(staged, rel), content), 32);
    if (toDelete.length) await runPool(toDelete, (name) => unlink(path.join(stagedIconsDir, name)), 32);
  } else {
    await mkdir(stagedIconsDir, { recursive: true });
    await runPool(moduleFiles, ({ rel, content }) => writeFile(path.join(staged, rel), content), 32);
  }

  const srcBytes = sizeOf(path.join(dir, "src"));
  await Promise.all([swap(distDir, staged), cp(license, path.join(dir, "LICENSE"))]);
  return `${pkg.name} ${megabytes(srcBytes + generatedBytes)}, ${moduleCount} modules`;
}

let cachedToolIndex;
function getToolIndex() {
  if (cachedToolIndex) return cachedToolIndex;
  const aliases = new Map(icons.map((icon) => [icon.name, icon.aliasOf]));
  cachedToolIndex = Buffer.from(
    JSON.stringify({
      hash: index.hash,
      icons: index.icons.map((icon) => (aliases.get(icon.name) ? { ...icon, aliasOf: aliases.get(icon.name) } : icon)),
      clashes: index.clashes,
    }),
  );
  return cachedToolIndex;
}

async function buildTool(name, bin) {
  const dir = path.join(root, "packages", name);
  const staged = path.join(dir, "dist.tmp");
  const chunks = getVariantChunks();
  const toolIndex = getToolIndex();

  await rm(staged, { recursive: true, force: true });
  await cp(path.join(dir, "src"), staged, { recursive: true });

  const copies = [cp(path.join(root, "packages/cli/src/core.js"), path.join(staged, "core.js"))];
  if (name === "cli") {
    const parser = path.join(root, "node_modules/@babel/parser");
    await mkdir(path.join(staged, "vendor"), { recursive: true });
    copies.push(
      cp(path.join(parser, "lib/index.js"), path.join(staged, "vendor/parser.cjs")),
      cp(path.join(parser, "LICENSE"), path.join(staged, "vendor/parser.LICENSE")),
    );
  }
  for (const file of SEARCH) {
    const source = path.join(iconsDir, file);
    if (!existsSync(source)) throw new Error(`icons/${file} is missing, run pnpm icons:public in the monorepo`);
    copies.push(cp(source, path.join(staged, file)));
  }

  const data = path.join(staged, "data");
  await mkdir(data, { recursive: true });
  await Promise.all([
    ...copies,
    writeFile(path.join(data, "index.json"), toolIndex),
    ...chunks.map(({ file, content }) => writeFile(path.join(data, file), content)),
  ]);

  const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
  if (pkg.bin?.[bin] !== `dist/${name === "cli" ? "cli" : "server"}.js`) throw new Error(`${pkg.name}: bin ${bin} should point at dist`);
  await Promise.all([swap(path.join(dir, "dist"), staged), cp(license, path.join(dir, "LICENSE"))]);
  return `${pkg.name} ${megabytes(sizeOf(path.join(dir, "dist")))}`;
}

const jobs = [];
if (!only.length || only.includes("svg")) jobs.push(buildSvg());
for (const framework of ["react", "vue"]) if (!only.length || only.includes(framework)) jobs.push(buildComponents(framework));
for (const [name, bin] of [["cli", "coolicons"], ["mcp", "coolicons-mcp"]]) if (!only.length || only.includes(name)) jobs.push(buildTool(name, bin));
const settled = await Promise.allSettled(jobs);
const failed = settled.find((entry) => entry.status === "rejected");
if (failed) throw failed.reason;
const results = settled.map((entry) => entry.value);
console.log(`${icons.length} icons, set ${manifest.hash}, in ${((performance.now() - started) / 1000).toFixed(1)} s`);
for (const line of results) console.log(`  ${line}`);
