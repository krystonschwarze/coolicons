import { readFileSync } from "node:fs";
import { parse } from "#parser";

export const mapping = JSON.parse(
  readFileSync(new URL("./lucide.json", import.meta.url), "utf8"),
);
const types = new Map([
  ["LucideIcon", "IconComponent"],
  ["LucideProps", "IconProps"],
]);
const UNSUPPORTED_PROPS = new Set([
  "absoluteStrokeWidth",
  "nonScalingStroke",
  "aria-label",
  "aria-labelledby",
  "role",
]);
const ALLOWED_REF_PARENTS = new Set([
  "JSXExpressionContainer",
  "TSTypeQuery",
  "ArrayExpression",
  "ReturnStatement",
  "ExportDefaultDeclaration",
]);
const CONTEXT_IMPORTS = new Set(["LucideProvider", "useLucideContext"]);
const EXPORT_LINE =
  /^export\s*\{([^}]+)\}\s*from\s*(?:"[^"\n]*"|'[^'\n]*')\s*;?\s*$/;
const EXPORT_SPEC = /^(?:(?:default|[A-Za-z_$][\w$]*)\s+as\s+)?([A-Za-z_$][\w$]*)$/;
const VARIANT_SPEC =
  /^@coolicons\/react(?:\/(line|duocolor|duotone|fill|bulk)(?:\/(sharp|regular|round))?)?$/;
const LUCIDE_SOURCE = /^lucide-react(?:\/|$)/;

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

export function syntax(source, file) {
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

export function variantsFromAst(ast) {
  const out = [];
  for (const stmt of ast.program.body) {
    if (
      stmt.type !== "ImportDeclaration" ||
      stmt.importKind === "type" ||
      stmt.specifiers.every((s) => s.importKind === "type")
    )
      continue;
    const match = VARIANT_SPEC.exec(stmt.source.value);
    if (match) out.push(`${match[1] ?? "line"}/${match[2] ?? "regular"}`);
  }
  return out;
}

export function variantsIn(source, file, ast) {
  if (!source.includes("@coolicons/react")) return [];
  return variantsFromAst(ast ?? syntax(source, file));
}

export function componentNames(file) {
  const source = readFileSync(file, "utf8");
  const names = new Set();
  const lines = source.split(/\r?\n/);
  let fastOk = true;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const match = EXPORT_LINE.exec(line);
    if (!match) {
      fastOk = false;
      break;
    }
    const parts = match[1].split(",");
    for (let j = 0; j < parts.length; j++) {
      const part = parts[j].trim();
      if (!part) continue;
      const spec = EXPORT_SPEC.exec(part);
      if (!spec) {
        fastOk = false;
        break;
      }
      names.add(spec[1]);
    }
    if (!fastOk) break;
  }
  if (fastOk) return names;
  const { program } = syntax(source, file);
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
  for (const field in node) {
    if (
      field === "loc" ||
      field === "extra" ||
      field === "leadingComments" ||
      field === "trailingComments" ||
      field === "innerComments"
    )
      continue;
    const child = node[field];
    if (!child || typeof child !== "object") continue;
    if (Array.isArray(child)) {
      for (let i = 0; i < child.length; i++) walk(child[i], visit, node, field);
    } else {
      walk(child, visit, node, field);
    }
  }
}

function inspect(program) {
  const uses = new Map(),
    unsupported = new Map(),
    external = [],
    isolated = new Set();
  walk(program, (node, parent, key) => {
    const type = node.type;
    if (type === "ObjectPattern") {
      for (const item of node.properties) isolated.add(item);
    } else if (type === "ExportNamedDeclaration" && node.source) {
      for (const item of node.specifiers) isolated.add(item);
    } else if (type === "JSXOpeningElement") {
      for (const attr of node.attributes) {
        if (attr.type === "JSXSpreadAttribute")
          unsupported.set(node.name.name, "Review spread props");
        else if (UNSUPPORTED_PROPS.has(attr.name?.name))
          unsupported.set(node.name.name, `Review ${attr.name.name}`);
      }
    } else if (
      type === "CallExpression" &&
      (node.callee.name === "createElement" ||
        node.callee.property?.name === "createElement") &&
      node.arguments[1]
    ) {
      unsupported.set(node.arguments[0].name, "Review createElement props");
    } else if (type === "Identifier" || type === "JSXIdentifier") {
      let list = uses.get(node.name);
      if (!list) {
        list = [];
        uses.set(node.name, list);
      }
      list.push({ node, parent, key, isolated: isolated.has(parent) });
    }
    const source =
      node.source?.value ??
      (type === "CallExpression" && node.callee.name === "require"
        ? node.arguments[0]?.value
        : null);
    if (
      typeof source === "string" &&
      LUCIDE_SOURCE.test(source) &&
      !(type === "ImportDeclaration" && source === "lucide-react")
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
        ((parent.type === "JSXOpeningElement" ||
          parent.type === "JSXClosingElement") &&
          key === "name") ||
        (parent.type === "ObjectProperty" && key === "value") ||
        (parent.type === "ExportSpecifier" && key === "local") ||
        (parent.type === "VariableDeclarator" && key === "init") ||
        (parent.type === "CallExpression" && key === "arguments") ||
        ALLOWED_REF_PARENTS.has(parent.type)
      )
    )
      return;
    edits.push({ start: node.start, end: node.end, text });
  }
  return edits;
}

const specifier = (name, local, asType) =>
  (asType ? "type " : "") + name + (name === local ? "" : ` as ${local}`);

export function convert(source, file, entry = "@coolicons/react", parsedAst) {
  const changes = [],
    skipped = [],
    edits = [];
  const result = { code: source, changes, skipped };
  if (!source.includes("lucide-react")) return result;
  const ast = parsedAst ?? syntax(source, file);
  const { uses, unsupported, external } = inspect(ast.program);
  const context = ast.program.body.some(
    (statement) =>
      statement.source?.value === "lucide-react" &&
      statement.specifiers?.some((spec) =>
        CONTEXT_IMPORTS.has(spec.imported?.name),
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
