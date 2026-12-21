import { readFileSync } from "node:fs";
import { parse } from "#parser";

export const mapping = JSON.parse(
  readFileSync(new URL("./lucide.json", import.meta.url), "utf8"),
);
const types = new Map([
  ["LucideIcon", "IconComponent"],
  ["LucideProps", "IconProps"],
]);

export function replacement(name) {
  if (types.has(name)) return types.get(name);
  if (!name || (name.startsWith("Lucide") && name.endsWith("Icon"))) return;
  const key = name.replace(/^Lucide/, "").replace(/Icon$/, "");
  if (!Object.hasOwn(mapping, key)) return;
  return `${mapping[key]
    .split("-")
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join("")}Icon`;
}

function syntax(source, file) {
  const plugins = ["decorators-legacy", "importAttributes"];
  if (/\.[cm]?tsx?$/.test(file)) plugins.push("typescript");
  if (!/\.[cm]?ts$/.test(file)) plugins.push("jsx");
  return parse(source, {
    sourceType: "unambiguous",
    plugins,
    createImportExpressions: true,
    allowReturnOutsideFunction: true,
  });
}

export function variantsIn(source, file) {
  if (!source.includes("@coolicons/react")) return [];
  return syntax(source, file).program.body.flatMap((stmt) => {
    if (
      stmt.type !== "ImportDeclaration" ||
      stmt.importKind === "type" ||
      stmt.specifiers.every((s) => s.importKind === "type")
    )
      return [];
    const match =
      /^@coolicons\/react(?:\/(line|duocolor|duotone|fill|bulk)(?:\/(sharp|regular|round))?)?$/.exec(
        stmt.source.value,
      );
    return match ? [`${match[1] ?? "line"}/${match[2] ?? "regular"}`] : [];
  });
}

export function componentNames(file) {
  const { program } = syntax(readFileSync(file, "utf8"), file);
  return new Set(
    program.body.flatMap((stmt) =>
      stmt.type === "ExportNamedDeclaration"
        ? stmt.specifiers.map((s) => s.exported.name)
        : [],
    ),
  );
}

function walk(node, visit, parent = null, key = "") {
  if (!node || typeof node.type !== "string") return;
  visit(node, parent, key);
  for (const [field, child] of Object.entries(node)) {
    if (
      !child ||
      typeof child !== "object" ||
      field === "loc" ||
      field === "extra" ||
      field.endsWith("Comments")
    )
      continue;
    if (Array.isArray(child))
      for (const item of child) walk(item, visit, node, field);
    else walk(child, visit, node, field);
  }
}

function inspect(program) {
  const uses = new Map(),
    unsupported = new Map(),
    external = [],
    isolated = new Set();
  walk(program, (node, parent, key) => {
    if (node.type === "ObjectPattern")
      for (const item of node.properties) isolated.add(item);
    if (node.type === "ExportNamedDeclaration" && node.source)
      for (const item of node.specifiers) isolated.add(item);
    if (node.type === "JSXOpeningElement") {
      for (const attr of node.attributes) {
        const prop = attr.name?.name;
        if (attr.type === "JSXSpreadAttribute")
          unsupported.set(node.name.name, "Review spread props");
        else if (
          [
            "absoluteStrokeWidth",
            "nonScalingStroke",
            "aria-label",
            "aria-labelledby",
            "role",
          ].includes(prop)
        )
          unsupported.set(node.name.name, `Review ${prop}`);
      }
    }
    if (
      node.type === "CallExpression" &&
      (node.callee.name === "createElement" ||
        node.callee.property?.name === "createElement") &&
      node.arguments[1]
    )
      unsupported.set(node.arguments[0].name, "Review createElement props");
    if (node.type === "Identifier" || node.type === "JSXIdentifier") {
      if (!uses.has(node.name)) uses.set(node.name, []);
      uses
        .get(node.name)
        .push({ node, parent, key, isolated: isolated.has(parent) });
    }
    const source =
      node.source?.value ??
      (node.type === "CallExpression" && node.callee.name === "require"
        ? node.arguments[0]?.value
        : null);
    if (
      typeof source === "string" &&
      /^lucide-react(?:\/|$)/.test(source) &&
      !(node.type === "ImportDeclaration" && source === "lucide-react")
    )
      external.push({
        line: node.loc.start.line,
        source,
        reason: "Dynamic, deep or re-exported import",
      });
  });
  return { uses, unsupported, external };
}

const patch = (s, edits) =>
  edits
    .sort((a, b) => b.start - a.start)
    .reduce(
      (text, e) => text.slice(0, e.start) + e.text + text.slice(e.end),
      s,
    );

function references(uses, local, next) {
  if (uses.has(next)) return;
  const edits = [];
  for (const { node, parent, key, isolated } of uses.get(local) ?? []) {
    if (isolated) return;
    if (parent.type === "ImportSpecifier") continue;
    if (parent.type === "JSXAttribute" && key === "name") continue;
    if (parent.type === "ObjectProperty" && !parent.computed && key === "key")
      continue;
    if (parent.type === "ExportSpecifier" && key === "exported") continue;
    if (
      parent.type === "MemberExpression" &&
      !parent.computed &&
      key === "property"
    )
      continue;
    let text = next;
    if (parent.type === "ObjectProperty" && key === "value" && parent.shorthand)
      text = `${local}: ${next}`;
    else if (
      parent.type === "ExportSpecifier" &&
      parent.local.start === parent.exported.start
    )
      text = `${next} as ${local}`;
    else if (
      !(
        (["JSXOpeningElement", "JSXClosingElement"].includes(parent.type) &&
          key === "name") ||
        (parent.type === "ObjectProperty" && key === "value") ||
        (parent.type === "ExportSpecifier" && key === "local") ||
        (parent.type === "VariableDeclarator" && key === "init") ||
        (parent.type === "CallExpression" && key === "arguments") ||
        [
          "JSXExpressionContainer",
          "TSTypeQuery",
          "ArrayExpression",
          "ReturnStatement",
          "ExportDefaultDeclaration",
        ].includes(parent.type)
      )
    )
      return;
    edits.push({ start: node.start, end: node.end, text });
  }
  return edits;
}

const specifier = (name, local, asType) =>
  (asType ? "type " : "") + name + (name === local ? "" : ` as ${local}`);

export function convert(source, file, entry = "@coolicons/react") {
  const changes = [],
    skipped = [],
    edits = [];
  const result = { code: source, changes, skipped };
  if (!source.includes("lucide-react")) return result;
  const ast = syntax(source, file);
  const { uses, unsupported, external } = inspect(ast.program);
  const context = ast.program.body.some(
    (statement) =>
      statement.source?.value === "lucide-react" &&
      statement.specifiers?.some((spec) =>
        ["LucideProvider", "useLucideContext"].includes(spec.imported?.name),
      ),
  );
  skipped.push(...external);
  const added = new Set();
  const eol = source.includes("\r\n") ? "\r\n" : "\n";
  for (const statement of ast.program.body) {
    if (
      statement.type !== "ImportDeclaration" ||
      statement.source.value !== "lucide-react"
    )
      continue;
    const line = statement.loc.start.line;
    const specs = statement.specifiers;
    if (
      !specs.length ||
      specs.some((s) => s.type !== "ImportSpecifier" || !s.imported.name) ||
      statement.attributes?.length ||
      ast.comments.some(
        (c) => c.start >= statement.start && c.end <= statement.end,
      )
    ) {
      skipped.push({
        line,
        source: "lucide-react",
        reason: "Namespace, default, side effect or annotated import",
      });
      continue;
    }
    const keep = [],
      move = [];
    for (const spec of specs) {
      const imported = spec.imported.name,
        local = spec.local.name;
      const target = replacement(imported);
      const item = { line: spec.loc.start.line, source: imported };
      const isType =
        statement.importKind === "type" || spec.importKind === "type";
      const reason = !target
        ? "No reviewed match"
        : context
          ? "Uses Lucide context"
          : unsupported.has(local)
            ? unsupported.get(local)
            : types.has(imported) &&
                (/\b(?:absoluteStrokeWidth|nonScalingStroke)\b/.test(source) ||
                  (imported === "LucideProps" && /\bref\b/.test(source)))
              ? "Review Lucide prop types"
              : types.has(imported) && !isType && !/\.[cm]?tsx?$/.test(file)
                ? "Type in JavaScript"
                : null;
      if (reason) {
        skipped.push({ ...item, reason });
        keep.push(source.slice(spec.start, spec.end));
        continue;
      }
      const refs =
        imported === local &&
        target !== local &&
        !types.has(imported) &&
        !isType
          ? references(uses, local, target)
          : undefined;
      const binding = refs ? target : local;
      const signature = JSON.stringify([
        statement.importKind,
        spec.importKind,
        target,
        binding,
      ]);
      if (!added.has(signature)) {
        move.push(
          specifier(
            target,
            binding,
            spec.importKind === "type" ||
              (types.has(imported) && statement.importKind !== "type"),
          ),
        );
        added.add(signature);
      }
      if (refs) edits.push(...refs);
      changes.push({ ...item, target, local: binding });
    }
    if (keep.length === specs.length) continue;
    const quote = source[statement.source.start];
    const end = source[statement.end - 1] === ";" ? ";" : "";
    const prefix = statement.importKind === "type" ? "import type" : "import";
    const declaration = (items, from) =>
      `${prefix} { ${items.join(", ")} } from ${quote}${from}${quote}${end}`;
    const lines = [];
    if (keep.length) lines.push(declaration(keep, "lucide-react"));
    if (move.length) lines.push(declaration(move, entry));
    edits.push({
      start: statement.start,
      end: statement.end,
      text: lines.join(eol),
    });
  }
  if (edits.length) {
    result.code = patch(source, edits);
    syntax(result.code, file);
  }
  return result;
}
