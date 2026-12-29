import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export const root = path.resolve(import.meta.dirname, "..");
export const iconsDir = path.join(root, "icons");
export const manifestFile = path.join(iconsDir, "manifest.json");

export const STYLES = ["line", "duocolor", "duotone", "fill", "bulk"];
export const RADII = ["sharp", "regular", "round"];
export const VARIANTS = STYLES.flatMap((style) => RADII.map((radius) => `${style}/${radius}`));

const STROKE = 'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
export const PAINTS = [
  STROKE,
  `${STROKE} stroke-opacity="0.4"`,
  'fill="currentColor"',
  'fill="currentColor" fill-opacity="0.2"',
  'fill="currentColor" fill-opacity="0.4"',
];
const PAINT_INDEX = new Map(PAINTS.map((paint, index) => [paint, index]));
export const STROKED_PAINTS = 2;

export const OPEN = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">\n';
export const CLOSE = "</svg>\n";
const PATH = /^<path d="([MmLlHhVvCcSsQqTtAaZz0-9 .,eE-]+)" (.+)\/>$/;
const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

export const dataFile = path.join(iconsDir, "data", "index.json");
export const glyphOf = (text) => text.slice(OPEN.length - 1, -CLOSE.length);

export function checkIndex(manifest) {
  if (!existsSync(dataFile)) throw new Error("icons/data/index.json is missing, run pnpm icons:public in the monorepo");
  const index = JSON.parse(readFileSync(dataFile, "utf8"));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (index.hash !== manifest.hash || index.commit !== manifest.source.commit) throw new Error(`icons/data/index.json is for set ${index.hash}, the manifest is ${manifest.hash}`);
  if (!same(index.styles, manifest.styles) || !same(index.radii, manifest.radii)) throw new Error("icons/data/index.json lists other styles or radii than the manifest");
  if (!same(index.icons.map((icon) => [icon.name, icon.category]), manifest.icons.map((icon) => [icon.name, icon.category]))) throw new Error("icons/data/index.json lists other icons than the manifest");
  return index;
}

export const fingerprint = (text) => createHash("sha1").update(text).digest("hex").slice(0, 12);

export const componentName = (name) =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

export function parseSvg(text, label) {
  if (!text.startsWith(OPEN) || !text.endsWith(`\n${CLOSE}`)) throw new Error(`${label}: unexpected svg frame`);
  const lines = text.slice(OPEN.length, -CLOSE.length - 1).split("\n");
  if (lines.length < 1 || lines.length > 2) throw new Error(`${label}: ${lines.length} layers, the contract allows one or two`);
  return lines.map((line) => {
    const match = PATH.exec(line);
    if (!match) throw new Error(`${label}: unexpected element ${line.slice(0, 60)}`);
    const paint = PAINT_INDEX.get(match[2]);
    if (paint === undefined) throw new Error(`${label}: unexpected paint ${match[2]}`);
    return [paint, match[1]];
  });
}

export const serializeSvg = (nodes) =>
  `${OPEN}${nodes.map(([paint, d]) => `<path d="${d}" ${PAINTS[paint]}/>`).join("\n")}\n${CLOSE}`;

export const readManifest = () => JSON.parse(readFileSync(manifestFile, "utf8"));

export function checkReadme(manifest) {
  if (!manifest.clashes) return;
  const line = Object.keys(manifest.clashes)
    .map((name) => `\`${componentName(name)}Icon\``)
    .join(", ");
  if (!readFileSync(path.join(root, "README.md"), "utf8").includes(`\n${line}\n`)) throw new Error(`README.md must list the names that need the Icon suffix in one line:\n${line}`);
}

function validateManifest(manifest, errors) {
  if (manifest.format !== 1) errors.push(`manifest format ${manifest.format}, expected 1`);
  if (manifest.styles?.join() !== STYLES.join()) errors.push(`styles ${manifest.styles} differ from ${STYLES}`);
  if (manifest.radii?.join() !== RADII.join()) errors.push(`radii ${manifest.radii} differ from ${RADII}`);
  if (manifest.source?.dirty !== false) errors.push("the export was made from a state with local changes");
  if (fingerprint(JSON.stringify(manifest.icons)) !== manifest.hash) errors.push("manifest hash does not match its icons");
  if (errors.length) throw new Error(errors.join("\n"));
}

function finalizeIcons(manifest, icons, byName, byComponent, errors) {
  for (const icon of icons) if (byComponent.has(`${icon.component}Icon`)) errors.push(`${icon.name}: ${icon.component}Icon clashes with the icon ${byComponent.get(`${icon.component}Icon`)}`);

  for (const icon of icons) {
    if (!icon.aliasOf) continue;
    const base = byName.get(icon.aliasOf);
    if (!base) errors.push(`${icon.name}: alias of unknown ${icon.aliasOf}`);
    else if (base.aliasOf) errors.push(`${icon.name}: alias of the alias ${icon.aliasOf}`);
    else for (const variant of VARIANTS) if (icon.files[variant]?.hash !== base.files[variant]?.hash) errors.push(`${icon.name}: ${variant} differs from ${icon.aliasOf}`);
  }

  if (manifest.clashes !== undefined) {
    const names = Object.keys(manifest.clashes);
    if (names.join() !== [...names].sort().join()) errors.push("clashes are not sorted by name");
    for (const [name, sources] of Object.entries(manifest.clashes)) {
      if (!byName.has(name)) errors.push(`clashes: ${name} is not an icon`);
      if (!Array.isArray(sources) || !sources.length || sources.some((source) => typeof source !== "string")) errors.push(`clashes: ${name} has no sources`);
    }
  }
}

function prepareEntries(manifest, errors) {
  const byName = new Map();
  const byComponent = new Map();
  const icons = manifest.icons.map((entry) => {
    const { name, category, aliasOf } = entry;
    if (!NAME.test(name)) errors.push(`${name}: not a lowercase kebab case name`);
    if (byName.has(name)) errors.push(`${name}: listed twice`);
    if (!category) errors.push(`${name}: no category`);
    const component = componentName(name);
    if (byComponent.has(component)) errors.push(`${name}: component ${component} clashes with ${byComponent.get(component)}`);
    byComponent.set(component, name);
    const icon = { name, component, category, aliasOf, files: {} };
    byName.set(name, icon);
    return icon;
  });
  return { icons, byName, byComponent };
}

function recordIconFile(icon, variant, hash, text, parsedByHash) {
  const label = `${variant}/${icon.name}.svg`;
  if (fingerprint(text) !== hash) return `${label} does not match its fingerprint`;
  let parsed = parsedByHash.get(hash);
  if (!parsed) {
    try {
      parsed = { hash, nodes: parseSvg(text, label), glyph: glyphOf(text) };
      parsedByHash.set(hash, parsed);
    } catch (error) {
      return error.message;
    }
  }
  icon.files[variant] = parsed;
  return null;
}

export function loadIcons(dir = iconsDir) {
  const manifest = JSON.parse(readFileSync(path.join(dir, "manifest.json"), "utf8"));
  const errors = [];
  validateManifest(manifest, errors);

  const { icons, byName, byComponent } = prepareEntries(manifest, errors);
  const parsedByHash = new Map();
  for (let i = 0; i < manifest.icons.length; i++) {
    const entry = manifest.icons[i];
    const icon = icons[i];
    for (const variant of VARIANTS) {
      const hash = entry.files?.[variant];
      if (!hash) {
        errors.push(`${variant}/${icon.name}.svg is missing`);
        continue;
      }
      const file = path.join(dir, "svg", variant, `${icon.name}.svg`);
      let text;
      try {
        text = readFileSync(file, "utf8");
      } catch (error) {
        if (error?.code === "ENOENT") {
          errors.push(`${variant}/${icon.name}.svg is missing`);
          continue;
        }
        throw error;
      }
      const problem = recordIconFile(icon, variant, hash, text, parsedByHash);
      if (problem) errors.push(problem);
    }
  }

  finalizeIcons(manifest, icons, byName, byComponent, errors);

  for (const variant of VARIANTS) {
    const folder = path.join(dir, "svg", variant);
    if (!existsSync(folder)) continue;
    for (const file of readdirSync(folder)) if (!byName.has(file.replace(/\.svg$/, ""))) errors.push(`${variant}/${file} is not in the manifest`);
  }
  for (const style of existsSync(path.join(dir, "svg")) ? readdirSync(path.join(dir, "svg")) : []) {
    if (!STYLES.includes(style)) errors.push(`svg/${style} is not a style`);
    else for (const radius of readdirSync(path.join(dir, "svg", style))) if (!RADII.includes(radius)) errors.push(`svg/${style}/${radius} is not a radius`);
  }

  if (errors.length) throw new Error(`${errors.length} problems:\n${errors.slice(0, 40).join("\n")}`);
  return { manifest, icons, byName };
}

export async function loadIconsAsync(dir = iconsDir, concurrency = 64) {
  const manifest = JSON.parse(await readFile(path.join(dir, "manifest.json"), "utf8"));
  const errors = [];
  validateManifest(manifest, errors);

  const { icons, byName, byComponent } = prepareEntries(manifest, errors);
  const parsedByHash = new Map();
  const tasks = [];
  for (let i = 0; i < manifest.icons.length; i++) {
    const entry = manifest.icons[i];
    const icon = icons[i];
    for (let v = 0; v < VARIANTS.length; v++) {
      const variant = VARIANTS[v];
      const hash = entry.files?.[variant];
      tasks.push({ icon, variant, hash, file: path.join(dir, "svg", variant, `${entry.name}.svg`) });
    }
  }

  const taskErrors = new Array(tasks.length);
  let next = 0;
  const worker = async () => {
    while (next < tasks.length) {
      const idx = next++;
      const { icon, variant, hash, file } = tasks[idx];
      if (!hash) {
        taskErrors[idx] = `${variant}/${icon.name}.svg is missing`;
        continue;
      }
      let text;
      try {
        text = await readFile(file, "utf8");
      } catch (error) {
        if (error?.code === "ENOENT") {
          taskErrors[idx] = `${variant}/${icon.name}.svg is missing`;
          continue;
        }
        throw error;
      }
      const problem = recordIconFile(icon, variant, hash, text, parsedByHash);
      if (problem) taskErrors[idx] = problem;
    }
  };

  const variantExtraErrors = VARIANTS.map(() => []);
  const styleExtraErrors = [];

  await Promise.all([
    ...Array.from({ length: Math.min(concurrency, tasks.length || 1) }, worker),
    ...VARIANTS.map(async (variant, vIdx) => {
      const folder = path.join(dir, "svg", variant);
      let entries;
      try {
        entries = await readdir(folder);
      } catch (error) {
        if (error?.code === "ENOENT") return;
        throw error;
      }
      for (const file of entries.sort()) if (!byName.has(file.replace(/\.svg$/, ""))) variantExtraErrors[vIdx].push(`${variant}/${file} is not in the manifest`);
    }),
    (async () => {
      let styles;
      try {
        styles = await readdir(path.join(dir, "svg"));
      } catch (error) {
        if (error?.code === "ENOENT") return;
        throw error;
      }
      for (const style of styles.sort()) {
        if (!STYLES.includes(style)) styleExtraErrors.push(`svg/${style} is not a style`);
        else for (const radius of (await readdir(path.join(dir, "svg", style))).sort()) if (!RADII.includes(radius)) styleExtraErrors.push(`svg/${style}/${radius} is not a radius`);
      }
    })(),
  ]);

  for (let i = 0; i < taskErrors.length; i++) if (taskErrors[i]) errors.push(taskErrors[i]);
  finalizeIcons(manifest, icons, byName, byComponent, errors);
  for (const list of variantExtraErrors) errors.push(...list);
  errors.push(...styleExtraErrors);

  if (errors.length) throw new Error(`${errors.length} problems:\n${errors.slice(0, 40).join("\n")}`);
  return { manifest, icons, byName };
}
