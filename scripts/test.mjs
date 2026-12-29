import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { checkIndex, CLOSE, iconsDir, loadIcons, OPEN, RADII, STYLES, VARIANTS } from "./icons.mjs";

const started = performance.now();
const { manifest, icons, byName } = loadIcons();
const keywords = new Map(checkIndex(manifest).icons.map((icon) => [icon.name, icon.keywords]));

function canonical(markup) {
  const tags = [...markup.replace(/<!--.*?-->/g, "").matchAll(/<(svg|path|title)((?:\s+[a-zA-Z-]+="[^"]*")*)\s*\/?>(?:([^<]*)<\/title>)?/g)];
  return tags.map(([, tag, attributes, text]) => ({
    tag,
    attributes: Object.fromEntries([...attributes.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]).sort()),
    ...(text === undefined ? {} : { text }),
  }));
}

const expected = (variant, name, extra = { "aria-hidden": "true" }) => {
  const [svg, ...paths] = canonical(readFileSync(path.join(iconsDir, "svg", variant, `${name}.svg`), "utf8"));
  return [{ ...svg, attributes: Object.fromEntries(Object.entries({ ...svg.attributes, ...extra }).filter(([, value]) => value !== undefined).sort()) }, ...paths];
};

const split = (markup) => markup.replace(/<!--.*?-->/g, "").split(/(?=<svg )/).filter(Boolean);
const entryOf = (variant) => (variant === "line/regular" ? "" : `/${variant}`);
const styleEntry = (variant) => variant.endsWith("/regular") && `/${variant.split("/")[0]}`;

// react-native-svg only runs in an app, so Svg and Path become plain tags and the props they get are compared.
registerHooks({
  resolve: (specifier, context, next) =>
    specifier === "react-native-svg" ? { url: 'data:text/javascript,export const Svg = "svg", Path = "path";', shortCircuit: true } : next(specifier, context),
});
const nativeMarkup = ({ type, props: { children = [], ...props } }) => {
  const attributes = Object.entries(props).filter(([, value]) => value != null).map(([key, value]) => ` ${key.replace(/^(stroke|fill)([A-Z])/, (_, paint, rest) => `${paint}-${rest.toLowerCase()}`)}="${value}"`);
  return `<${type}${attributes.join("")}>${[children].flat().filter(Boolean).map(nativeMarkup).join("")}</${type}>`;
};
const nativeFrame = { color: "black", xmlns: undefined };
const nativeHidden = { ...nativeFrame, "aria-hidden": "true" };

const frameworks = {
  react: {
    renderAll: (components) => renderToStaticMarkup(createElement(Fragment, null, ...components.map((Component, key) => createElement(Component, { key })))),
    render: (Component, props) => renderToStaticMarkup(createElement(Component, props)),
  },
  "react-native": {
    renderAll: (components) => components.map((Component) => nativeMarkup(Component.render({}, null))).join(""),
    render: (Component, props) => nativeMarkup(Component.render(props, null)),
    extra: nativeHidden,
  },
  vue: {
    renderAll: (components) => renderToString(createSSRApp({ render: () => components.map((Component) => h(Component)) })),
    render: (Component, props) => renderToString(createSSRApp({ render: () => h(Component, props) })),
  },
};

let renders = 0;
for (const [framework, { renderAll, render, extra }] of Object.entries(frameworks)) {
  for (const variant of VARIANTS) {
    const module = await import(`@coolicons/${framework}${entryOf(variant)}`);
    assert.deepEqual(Object.keys(module).sort(), icons.flatMap((icon) => [icon.component, `${icon.component}Icon`]).sort(), `${framework} ${variant} exports`);
    assert.ok(icons.every((icon) => module[`${icon.component}Icon`] === module[icon.component]), `${framework} ${variant} Icon names`);
    for (const alias of [styleEntry(variant), variant === "line/regular" && "/line/regular"].filter(Boolean)) {
      const other = await import(`@coolicons/${framework}${alias}`);
      assert.ok(icons.every((icon) => other[icon.component] === module[icon.component]), `${framework}${alias} matches ${variant}`);
    }
    const markups = split(await renderAll(icons.map((icon) => module[icon.component])));
    assert.equal(markups.length, icons.length, `${framework} ${variant} rendered count`);
    icons.forEach((icon, index) => assert.deepEqual(canonical(markups[index]), expected(variant, icon.name, extra), `${framework} ${variant}/${icon.name}`));
    if (framework === "react-native") {
      const entries = await Promise.all(icons.map((icon) => import(`@coolicons/react-native/${variant}/${icon.name}`)));
      icons.forEach((icon, index) => assert.equal(entries[index].default, module[icon.component], `react-native ${variant}/${icon.name} has its own entry`));
    }
    renders += markups.length;
  }

  const line = await import(`@coolicons/${framework}`);
  const duocolor = await import(`@coolicons/${framework}/duocolor`);
  const bulk = await import(`@coolicons/${framework}/bulk/round`);
  const sized = canonical(await render(line.House, { size: 16 }));
  assert.equal(sized[0].attributes.width, "16");
  assert.equal(sized[0].attributes.height, "16");
  const thin = canonical(await render(duocolor.Folder, { strokeWidth: 1.5 }));
  assert.ok(thin.slice(1).every((node) => node.attributes["stroke-width"] === "1.5"), `${framework} strokeWidth on every stroke`);
  const filled = canonical(await render(bulk.Folder, { strokeWidth: 1.5 }));
  assert.ok(filled.every((node) => !("stroke-width" in node.attributes)), `${framework} strokeWidth leaves fills alone`);
  if (framework === "react-native") {
    const labelled = expected("line/regular", "house", { ...nativeFrame, accessible: "true", accessibilityRole: "image", accessibilityLabel: "Home" });
    assert.deepEqual(canonical(await render(line.House, { title: "Home" })), labelled, "react-native title is the accessibility label");
    assert.deepEqual(canonical(await render(line.House, { accessibilityLabel: "Home" })), labelled, "react-native accessibilityLabel works like title");
    assert.deepEqual(canonical(await render(line.House, { title: "" })), expected("line/regular", "house", extra), "react-native empty title stays hidden");
    const passed = canonical(await render(line.House, { color: "tomato", testID: "icon", "aria-hidden": false }));
    assert.deepEqual(passed, expected("line/regular", "house", { ...extra, color: "tomato", testID: "icon", "aria-hidden": "false" }), "react-native passes color and other props to Svg");
  } else {
    const titled = canonical(await render(line.House, { title: "Home" }));
    assert.equal(titled[0].attributes.role, "img");
    assert.equal(titled[0].attributes["aria-hidden"], undefined);
    assert.deepEqual(titled[1], { tag: "title", attributes: {}, text: "Home" });
    const classed = canonical(await render(line.House, framework === "react" ? { className: "icon", "aria-hidden": "false" } : { class: "icon", "aria-hidden": "false" }));
    assert.equal(classed[0].attributes.class, "icon");
    assert.equal(classed[0].attributes["aria-hidden"], "false");
  }

  const isSecondary = (node) => "stroke-opacity" in node.attributes || "fill-opacity" in node.attributes;
  const tinted = canonical(await render(duocolor.CalendarEvent, { secondaryColor: "tomato", secondaryOpacity: 0.6 }));
  const accents = tinted.slice(1).filter(isSecondary);
  assert.ok(accents.length, `${framework} duocolor calendar-event has an accent`);
  assert.ok(accents.every((node) => node.attributes.stroke === "tomato" && node.attributes["stroke-opacity"] === "0.6"), `${framework} secondary props reach the accent`);
  assert.ok(tinted.slice(1).filter((node) => !isSecondary(node)).every((node) => node.attributes.stroke === "currentColor"), `${framework} secondary props leave the main paths alone`);
  assert.ok(tinted.every((node) => !("style" in node.attributes)), `${framework} secondary props add no inline style`);
  const token = canonical(await render(bulk.Folder, { secondaryColor: "var(--brand)", secondaryOpacity: "var(--tone)" }));
  const tones = token.slice(1).filter(isSecondary);
  assert.ok(tones.length && tones.every((node) => node.attributes.fill === "var(--brand)" && node.attributes["fill-opacity"] === "var(--tone)"), `${framework} secondary props take CSS variables`);
  assert.deepEqual(canonical(await render(line.House, { secondaryColor: "tomato", secondaryOpacity: 0.6 })), expected("line/regular", "house", extra), `${framework} line has no secondary layer`);

  const meta = await import(`@coolicons/${framework}/meta`);
  assert.doesNotMatch(readFileSync(new URL(import.meta.resolve(`@coolicons/${framework}/meta`)), "utf8"), /^\s*(import|export \S.* from)\b/m, `${framework} meta imports nothing`);
  assert.deepEqual(
    meta.icons.map(({ name, category, aliasOf }) => [name, category, aliasOf]),
    icons.map(({ name, category, aliasOf }) => [name, category, aliasOf]),
    `${framework} meta lists the manifest`,
  );
  for (const entry of meta.icons) assert.deepEqual(entry.keywords, keywords.get(entry.name), `${framework} meta keywords of ${entry.name}`);
  const fillIsLine = new Set(meta.icons.filter((entry) => entry.fillIsLine).map((entry) => entry.name));
  for (const name of ["arrow-up", "check", "chart-line", "link", "activity"]) assert.ok(fillIsLine.has(name), `${framework} ${name} fills as its line`);
  for (const name of ["house", "heart", "folder", "calendar", "chart-sparkle", "log-in"]) assert.ok(!fillIsLine.has(name), `${framework} ${name} has an own fill`);
  for (const entry of meta.icons) if (entry.aliasOf) assert.equal(entry.fillIsLine, meta.icons.find((other) => other.name === entry.aliasOf).fillIsLine, `${framework} alias ${entry.name} fills like ${entry.aliasOf}`);
  if (framework === "react-native") continue;
  const dynamic = await import(`@coolicons/${framework}/dynamic`);
  assert.equal(dynamic.icons, meta.icons, `${framework} dynamic re-exports the meta`);
  for (const variant of VARIANTS) {
    const chunk = (await import(`../packages/${framework}/dist/data/${variant.replace("/", "-")}.js`)).default;
    assert.deepEqual(Object.keys(chunk), icons.map((icon) => icon.name), `${framework} data ${variant}`);
    for (const icon of icons) assert.deepEqual(chunk[icon.name], icon.files[variant].nodes, `${framework} data ${variant}/${icon.name}`);
  }
  const empty = canonical(await render(dynamic.CooliconsIcon, { name: "folder", variant: "bulk", radius: "round" }));
  assert.equal(empty.length, 1, `${framework} CooliconsIcon renders an empty frame before its data loads`);
  await dynamic.preload("bulk", "round");
  assert.deepEqual(canonical(await render(dynamic.CooliconsIcon, { name: "folder", variant: "bulk", radius: "round" })), expected("bulk/round", "folder"));
  const dynamicTone = canonical(await render(dynamic.CooliconsIcon, { name: "folder", variant: "bulk", radius: "round", secondaryOpacity: 0.3 }));
  assert.ok(dynamicTone.slice(1).filter(isSecondary).every((node) => node.attributes["fill-opacity"] === "0.3"), `${framework} CooliconsIcon takes the secondary props`);
  const unknown = canonical(await render(dynamic.CooliconsIcon, { name: "folder", variant: "nope" }));
  assert.equal(unknown.length, 1, `${framework} CooliconsIcon with an unknown variant renders an empty frame`);
}

const svgManifest = JSON.parse(readFileSync(new URL(import.meta.resolve("@coolicons/svg/manifest.json")), "utf8"));
assert.equal(svgManifest.hash, manifest.hash);
for (const style of STYLES) for (const radius of RADII) assert.ok(byName.size && readFileSync(new URL(import.meta.resolve(`@coolicons/svg/${style}/${radius}/house.svg`))));
const svgData = (file) => JSON.parse(readFileSync(new URL(import.meta.resolve(`@coolicons/svg/data/${file}`)), "utf8"));
assert.equal(svgData("index.json").hash, manifest.hash, "svg data index matches the set");
for (const variant of VARIANTS) {
  const chunk = svgData(`${variant.replace("/", "-")}.json`);
  assert.deepEqual(Object.keys(chunk), manifest.icons.map((icon) => icon.name), `svg data ${variant}`);
  for (const icon of manifest.icons)
    assert.equal(`${OPEN.trimEnd()}${chunk[icon.name]}${CLOSE}`, readFileSync(path.join(iconsDir, "svg", variant, `${icon.name}.svg`), "utf8"), `svg data ${variant}/${icon.name}`);
}

console.log(`${renders} renders and the dynamic data match the export, in ${((performance.now() - started) / 1000).toFixed(1)} s`);
