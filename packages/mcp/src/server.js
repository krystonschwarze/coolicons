#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { component, findIcon, iconSet, LookupError, RADII, SITE, STROKED, STYLES, findAll, suggest, svg, usage } from "./core.js";

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const CURRENT = "2026-07-28";
const LEGACY = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const SUPPORTED = [CURRENT, ...LEGACY];
const SERVER = { name: "coolicons", title: "coolicons", version };
const VERSION_KEY = "io.modelcontextprotocol/protocolVersion";
const CAPABILITIES_KEY = "io.modelcontextprotocol/clientCapabilities";
const COMPLETE = { resultType: "complete", _meta: { "io.modelcontextprotocol/serverInfo": SERVER } };
const CACHE = { ttlMs: 0, cacheScope: "public" };
const MAX_SEARCHES = 20;
const MAX_TERM = 64;

const MISSING_ICONS = `Check synonyms, list_icons and the latest set first. For shadcn/ui, verify the registry path. If icons are still missing, link existing requests or offer one draft at https://github.com/krystonschwarze/coolicons/issues/new with each distinct icon and its use. Omit private details and let the user submit it.`;

const INSTRUCTIONS = `coolicons is an open source icon set (MIT) in five styles and three corner radii. Never guess an icon name: resolve every name with search_icons before writing code, and look up several names in one call by separating them with commas. Suggestions fit what the words mean, not a name or tag, and results marked weak match only some words: check that they fit, and if nothing fits, tell the user instead of using a similar icon. To see every option in a theme, browse a category from describe_set with list_icons. Use get_usage for the exact import line, it applies the style and radius entry and the Icon suffix for names that clash with JavaScript or browser globals.

When adding or migrating icons, leave uncertain matches unchanged and ask the user. ${MISSING_ICONS} Prefill the link with a URL-encoded title ("Icon request: " plus the topic) and body. Never post automatically.`;

const style = { type: "string", enum: STYLES, description: "line, duocolor, duotone, fill or bulk. Default line." };
const radius = { type: "string", enum: RADII, description: "Corner radius: sharp, regular or round. Default regular." };
const readOnly = { readOnlyHint: true, openWorldHint: false };

const TOOLS = [
  {
    name: "describe_set",
    title: "Describe coolicons",
    description: "Counts, styles, corner radii, categories, packages and naming rules of coolicons. Call it once before choosing icons.",
    inputSchema: { type: "object", properties: {} },
    annotations: readOnly,
  },
  {
    name: "search_icons",
    title: "Search coolicons",
    description:
      "Find coolicons by name or meaning, ranked: exact name, then name parts, then tags like date for calendar. A purpose like \"turn off wifi\" also finds icons, listed as suggestions below the matches. Separate several searches with commas to resolve many names in one call, like \"delete, settings, chevron down\".",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          maxLength: (MAX_TERM + 2) * MAX_SEARCHES,
          description: `Up to ${MAX_SEARCHES} comma-separated searches of at most ${MAX_TERM} characters each.`,
        },
        limit: { type: "integer", minimum: 1, maximum: 50, description: "Results per search. Default 5." },
      },
      required: ["query"],
    },
    annotations: readOnly,
  },
  {
    name: "list_icons",
    title: "List coolicons",
    description:
      "Browse the icons of one category a page at a time, with component names and tags. Categories and counts come from describe_set. Useful when a search is weak or to compare every option in a theme.",
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string", description: "Category from describe_set, like Calendar or File." },
        offset: { type: "integer", minimum: 0, description: "Start at this icon. Default 0, pass the returned next offset for the following page." },
        limit: { type: "integer", minimum: 1, maximum: 200, description: "Icons per page. Default 50." },
      },
      required: ["category"],
    },
    annotations: readOnly,
  },
  {
    name: "get_icon",
    title: "Get coolicons SVG",
    description: "The SVG source of one icon in the chosen style and corner radius. Paints with currentColor.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", maxLength: MAX_TERM, description: "Exact icon name from search_icons, like calendar-event." },
        style,
        radius,
        size: { type: "integer", minimum: 1, description: "Width and height in pixels. Default 24." },
        strokeWidth: { type: "number", minimum: 0.5, maximum: 4, description: "Stroke width for line, duocolor and duotone. Default 2." },
      },
      required: ["name"],
    },
    annotations: readOnly,
  },
  {
    name: "get_usage",
    title: "Get coolicons import",
    description:
      "Install command and import code for one or more icons in React, Vue, plain SVG or the shadcn/ui registry, using the entry for the chosen style and corner radius.",
    inputSchema: {
      type: "object",
      properties: {
        names: { type: "string", maxLength: 4096, description: "Exact icon names, separated by commas." },
        framework: { type: "string", enum: ["react", "vue", "svg", "shadcn"], description: "Default react." },
        style,
        radius,
      },
      required: ["names"],
    },
    annotations: readOnly,
  },
];

function list(value, key) {
  const items = value.split(",").map((part) => part.trim()).filter(Boolean);
  if (!items.length) throw new LookupError(`${key} is empty.`);
  if (items.some((item) => [...item].length > MAX_TERM)) throw new LookupError(`Use at most ${MAX_TERM} characters per search or icon name.`);
  return items;
}

function describeSet() {
  const { icons, clashes } = iconSet();
  const counts = Object.entries(Object.groupBy(icons, (icon) => icon.category)).map(([category, members]) => `${category} (${members.length})`);
  return `coolicons ${version}: ${icons.length} icons, each in ${STYLES.length} styles and ${RADII.length} corner radii, on a 24 pixel grid with a 2 pixel stroke. MIT license. ${SITE}/?ref=mcp

Styles: line (strokes), duocolor (strokes with a lighter second stroke), duotone (strokes over a light tone), fill (solid shapes), bulk (solid shapes over a light tone). Only ${[...STROKED].join(", ")} take a stroke width.
Radii: sharp, regular (default), round.

Packages: @coolicons/react and @coolicons/vue (one component per icon, entries like @coolicons/react/fill and @coolicons/react/bulk/round), @coolicons/svg (files at @coolicons/svg/<style>/<radius>/<name>.svg), and the shadcn/ui registry, listed in the shadcn directory as @coolicons (npx shadcn@latest add @coolicons/<name>, files at ${SITE}/r/<name>.json).

Names are lowercase words joined by hyphens, like file-plus-corner. Components use PascalCase, like FilePlusCorner, and also export an Icon suffix. Use the suffix for ${Object.keys(clashes).length} names that clash with globals: ${Object.keys(clashes)
    .map((name) => component({ name }))
    .join(", ")}.

Categories: ${counts.join(", ")}.`;
}

const row = (icon) => {
  const alias = icon.aliasOf ? `, same drawing as ${icon.aliasOf}` : "";
  const missing = icon.missing?.length ? `, weak: no ${icon.missing.join(", ")}` : "";
  return `- ${icon.name} (${component(icon)}, ${icon.category}${alias}${missing})${icon.keywords.length ? `: ${icon.keywords.join(", ")}` : ""}`;
};

function searchIcons({ query, limit = 5 }) {
  const searches = list(query, "query");
  if (searches.length > MAX_SEARCHES) throw new LookupError(`Split the query into batches of at most ${MAX_SEARCHES} searches.`);
  let unmatched = false;
  const blocks = searches.map((term) => {
    const { hits, corrected, query: used, suggestions, weak } = findAll(term, limit);
    const lines = [];
    if (hits.length) lines.push(corrected.length ? ` results for "${used}".` : "", ...hits.map(row));
    if (suggestions.length) {
      if (!hits.length) lines.push("");
      lines.push("Suggestions, check that they fit:", ...suggestions.map(row));
    }
    if (weak.length) {
      if (!lines.length) lines.push(" no icon matches every word, weak matches below, check that they fit.");
      else lines.push("Weak matches by some words, check that they fit:");
      lines.push(...weak.map(row));
    }
    if (!hits.length && !suggestions.length) unmatched = true;
    if (lines.length) return `"${term}":${lines.join("\n")}`;
    const near = suggest(term);
    return `"${term}": no match.${near.length ? ` Close names: ${near.join(", ")}.` : ""}`;
  });
  if (unmatched) blocks.push(MISSING_ICONS);
  return blocks.join("\n\n");
}

function listIcons({ category, offset = 0, limit = 50 }) {
  const { icons } = iconSet();
  const wanted = String(category ?? "").trim().toLowerCase();
  const members = icons.filter((icon) => icon.category.toLowerCase() === wanted);
  if (!members.length) throw new LookupError(`No category "${category ?? ""}". Categories: ${[...new Set(icons.map((icon) => icon.category))].join(", ")}.`);
  const page = members.slice(offset, offset + limit);
  if (!page.length) throw new LookupError(`${members[0].category} has ${members.length} icons, offset ${offset} is past the end.`);
  const end = offset + page.length;
  return `${members[0].category}: icons ${offset + 1} to ${end} of ${members.length}.${end < members.length ? ` Next page: offset ${end}.` : ""}\n${page.map(row).join("\n")}`;
}

function getIcon({ name, style: chosen = "line", radius: corners = "regular", size = 24, strokeWidth = 2 }) {
  if (!name) throw new LookupError("name is required.");
  return svg(name, { style: chosen, radius: corners, size, strokeWidth });
}

function getUsage({ names, framework = "react", style: chosen = "line", radius: corners = "regular" }) {
  const wanted = list(names, "names");
  const { install, code } = usage(wanted, { framework, style: chosen, radius: corners });
  const clashing = wanted.map(findIcon).filter((icon) => Object.hasOwn(iconSet().clashes, icon.name));
  const note = clashing.length && (framework === "react" || framework === "vue") ? `\n\nUse the Icon suffix for ${clashing.map(component).join(", ")}: the plain name is a JavaScript, browser or framework name.` : "";
  return `${install}\n\n${code}${note}`;
}

const HANDLERS = { describe_set: describeSet, search_icons: searchIcons, list_icons: listIcons, get_icon: getIcon, get_usage: getUsage };

const send = (message) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);
const failure = (id, code, message, data) => send({ id, error: { code, message, data } });
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

function validateArguments(schema, args) {
  for (const [key, rule] of Object.entries(schema.properties)) {
    const value = args[key];
    if (value === undefined && !schema.required?.includes(key)) continue;
    const valid = rule.type === "integer" ? Number.isInteger(value) : typeof value === rule.type;
    if (!valid) throw new LookupError(`${key} must be of type ${rule.type}.`);
    if (rule.enum && !rule.enum.includes(value)) throw new LookupError(`${key} must be one of ${rule.enum.join(", ")}.`);
    if (rule.maxLength && (value.length > 2 * rule.maxLength || [...value].length > rule.maxLength)) {
      throw new LookupError(`${key} must be at most ${rule.maxLength} characters. Split long lists into smaller batches.`);
    }
    if (rule.minimum !== undefined && value < rule.minimum) throw new LookupError(`${key} must be at least ${rule.minimum}.`);
    if (rule.maximum !== undefined && value > rule.maximum) throw new LookupError(`${key} must be at most ${rule.maximum}.`);
  }
}

let legacyInitialized = false;

function handle(message) {
  const { id, method, params = {} } = message;
  if (id === undefined) return;
  if (message.jsonrpc !== "2.0" || typeof method !== "string" || !(typeof id === "string" || Number.isInteger(id))) {
    return failure(null, -32600, "Invalid request");
  }
  if (!isObject(params) || (params._meta !== undefined && !isObject(params._meta))) return failure(id, -32602, "Invalid params");
  const meta = params._meta ?? {};
  const modern = method === "server/discover" || VERSION_KEY in meta || CAPABILITIES_KEY in meta || "io.modelcontextprotocol/clientInfo" in meta;
  if (modern) {
    const requested = meta[VERSION_KEY];
    if (typeof requested !== "string" || !isObject(meta[CAPABILITIES_KEY])) {
      return failure(id, -32602, `Provide ${VERSION_KEY} and ${CAPABILITIES_KEY} in params._meta.`);
    }
    if (LEGACY.includes(requested)) return failure(id, -32602, "Use initialize for legacy protocol versions.");
    if (requested !== CURRENT) {
      return failure(id, -32022, "Unsupported protocol version", { supported: SUPPORTED, requested });
    }
  } else if (method === "initialize") {
    legacyInitialized = true;
    return send({
      id,
      result: {
        protocolVersion: LEGACY.includes(params.protocolVersion) ? params.protocolVersion : LEGACY[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER,
        instructions: INSTRUCTIONS,
      },
    });
  } else if (!legacyInitialized) {
    return failure(id, -32602, "Provide protocol metadata in params._meta or initialize a legacy session.");
  }

  const reply = (result) => send({ id, result: modern ? { ...COMPLETE, ...result } : result });
  if (method === "server/discover") return reply({ ...CACHE, supportedVersions: SUPPORTED, capabilities: { tools: {} }, instructions: INSTRUCTIONS });
  if (method === "ping") return reply({});
  if (method === "tools/list") return reply(modern ? { ...CACHE, tools: TOOLS } : { tools: TOOLS });
  if (method === "tools/call") {
    const { name, arguments: args = {} } = params;
    if (typeof name !== "string" || !isObject(args)) return failure(id, -32602, "Expected a tool name and an arguments object.");
    const tool = TOOLS.find((entry) => entry.name === name);
    if (!tool) return failure(id, -32602, `Unknown tool ${name}. Tools: ${Object.keys(HANDLERS).join(", ")}.`);
    try {
      validateArguments(tool.inputSchema, args);
      return reply({ content: [{ type: "text", text: HANDLERS[name](args) }] });
    } catch (error) {
      if (!(error instanceof LookupError)) throw error;
      return reply({ content: [{ type: "text", text: error.message }], isError: true });
    }
  }
  return failure(id, -32601, `Method not found: ${method}`);
}

const lines = createInterface({ input: process.stdin });
lines.on("line", (line) => {
  if (!line.trim()) return;
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return failure(null, -32700, "Parse error");
  }
  if (Array.isArray(message) || typeof message !== "object" || message === null) return failure(null, -32600, "Invalid request");
  try {
    handle(message);
  } catch (error) {
    process.stderr.write(`${error.stack ?? error}\n`);
    if (message.id !== undefined && message.id !== null) failure(message.id, -32603, "Internal error");
  }
});
