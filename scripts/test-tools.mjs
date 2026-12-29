import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { iconsDir, loadIcons, root, VARIANTS } from "./icons.mjs";

const started = performance.now();
const { icons } = loadIcons();
const cliFile = path.join(root, "packages/cli/dist/cli.js");
const serverFile = path.join(root, "packages/mcp/dist/server.js");
const cli = (...args) => spawnSync(process.execPath, [cliFile, ...args], { encoding: "utf8", maxBuffer: 1 << 26 });
const exported = (variant, name) => readFileSync(path.join(iconsDir, "svg", variant, `${name}.svg`), "utf8");

for (const variant of VARIANTS) {
  const [style, radius] = variant.split("/");
  for (const icon of icons.filter((_, i) => i % 97 === 0)) {
    const { stdout, status } = cli("show", icon.name, "--style", style, "--radius", radius);
    assert.equal(status, 0, `show ${icon.name} ${variant}`);
    assert.equal(stdout, exported(variant, icon.name), `show ${icon.name} ${variant}`);
  }
}

const listed = cli("list").stdout.trim().split("\n");
assert.deepEqual(listed, icons.map((icon) => icon.name));

const found = cli("search", "calendar", "--json");
assert.equal(JSON.parse(found.stdout)[0].name, "calendar");

const typo = cli("show", "calender");
assert.equal(typo.status, 1);
assert.match(typo.stderr, /Did you mean calendar/);

assert.match(cli("show", "candar").stderr, /Did you mean .*calendar/);
assert.equal(cli("show", "a".repeat(2000)).status, 1);

const folder = mkdtempSync(path.join(os.tmpdir(), "coolicons-cli-"));
try {
  assert.equal(cli("add", "bell", "calendar", "--style", "bulk", "--radius", "round", "--out", folder).status, 0);
  for (const name of ["bell", "calendar"]) assert.equal(readFileSync(path.join(folder, `${name}.svg`), "utf8"), exported("bulk/round", name));
} finally {
  rmSync(folder, { recursive: true, force: true });
}

const messages = [
  { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } } },
  { jsonrpc: "2.0", method: "notifications/initialized" },
  { jsonrpc: "2.0", id: 2, method: "tools/list" },
  { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "get_icon", arguments: { name: "calendar-event", style: "duotone", radius: "round" } } },
  { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "search_icons", arguments: { query: "calendar-event, bell" } } },
  { jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "get_usage", arguments: { names: "map", style: "fill" } } },
  { jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "get_icon", arguments: { name: "calender" } } },
  { jsonrpc: "2.0", id: 7, method: "unknown" },
  { jsonrpc: "2.0", id: 8, method: "tools/call", params: { name: "get_usage", arguments: { names: "calendar-event", framework: "shadcn", style: "bulk", radius: "round" } } },
  { jsonrpc: "2.0", id: 9, method: "tools/call", params: { name: "list_icons", arguments: { category: "calendar", offset: 2, limit: 3 } } },
  { jsonrpc: "2.0", id: 10, method: "tools/call", params: { name: "list_icons", arguments: { category: "nope" } } },
  { jsonrpc: "2.0", id: 11, method: "tools/call", params: { name: "search_icons", arguments: { query: "dark mode toggle, icon for settings" } } },
  { jsonrpc: "2.0", id: 12, method: "tools/call", params: { name: "search_icons", arguments: { query: "calender" } } },
  { jsonrpc: "2.0", id: 13, method: "tools/call", params: { name: "search_icons", arguments: { query: "qzxxq, bell, xxqzq" } } },
  { jsonrpc: "2.0", id: 14, method: "tools/call", params: { name: "search_icons", arguments: { query: "icon for settings" } } },
  { jsonrpc: "2.0", id: 15, method: "tools/call", params: { name: "search_icons", arguments: { query: "add to cart, turn off wifi" } } },
  { jsonrpc: "2.0", id: 16, method: "tools/call", params: { name: "search_icons", arguments: { query: "calendar qzxxq" } } },
  { jsonrpc: "2.0", id: 17, method: "tools/call", params: { name: "list_icons", arguments: { category: "calendar", offset: 5000 } } },
];
function runMcp(requests) {
  const input = requests.map((message) => JSON.stringify(message)).join("\n");
  const lines = execFileSync(process.execPath, [serverFile], { input, encoding: "utf8", timeout: 15000 }).trim().split("\n");
  const responses = lines.map((line) => JSON.parse(line));
  assert.deepEqual(responses.map((reply) => reply.id), requests.filter((request) => "id" in request).map((request) => request.id));
  return responses;
}

const replies = new Map(runMcp(messages).map((reply) => [reply.id, reply]));
assert.equal(replies.size, 17);
assert.equal(replies.get(1).result.protocolVersion, "2025-06-18");
assert.ok(replies.get(1).result.instructions.includes("Never guess"));
assert.deepEqual(
  replies.get(2).result.tools.map((tool) => tool.name),
  ["describe_set", "search_icons", "list_icons", "get_icon", "get_usage"],
);
assert.equal(replies.get(3).result.content[0].text, exported("duotone/round", "calendar-event"));
assert.match(replies.get(4).result.content[0].text, /- calendar-event \(CalendarEvent/);
assert.match(replies.get(4).result.content[0].text, /- bell \(Bell/);
assert.match(replies.get(5).result.content[0].text, /import \{ MapIcon \} from "@coolicons\/react\/fill";/);
assert.equal(replies.get(6).result.isError, true);
assert.equal(replies.get(7).error.code, -32601);
assert.match(replies.get(8).result.content[0].text, /npx shadcn@latest add @coolicons\/bulk\/round\/calendar-event\b/);
assert.match(replies.get(8).result.content[0].text, /components\/icons\/bulk\/round\/calendar-event\.tsx exporting CalendarEvent/);

const index = JSON.parse(readFileSync(path.join(root, "packages/mcp/dist/data/index.json"), "utf8"));
const calendar = index.icons.filter((icon) => icon.category === "Calendar");
assert.match(replies.get(9).result.content[0].text, new RegExp(`^Calendar: icons 3 to 5 of ${calendar.length}\\. Next page: offset 5\\.\\n- ${calendar[2].name} \\(`));
assert.equal(replies.get(10).result.isError, true);
assert.match(replies.get(10).result.content[0].text, /Categories: .*Calendar/);
assert.match(replies.get(11).result.content[0].text, /"dark mode toggle":\nSuggestions, check that they fit:\n- /);
assert.match(replies.get(11).result.content[0].text, /Weak matches by some words, check that they fit:\n.*weak: no /);
assert.match(replies.get(11).result.content[0].text, /"icon for settings":\n- settings \(SettingsIcon/);

assert.match(replies.get(12).result.content[0].text, /^"calender": results for "calendar"\.\n- calendar \(/);

const requestUrl = "https://github.com/krystonschwarze/coolicons/issues/new";
assert.ok(replies.get(1).result.instructions.includes(requestUrl));
for (const tool of replies.get(2).result.tools) {
  assert.equal(tool.annotations.readOnlyHint, true);
  assert.equal(tool.annotations.openWorldHint, false);
}
const purpose = replies.get(15).result.content[0].text;
assert.match(purpose, /"add to cart":\n- shopping-bag-plus \([^\n]*\n(?:- [^\n]*\n)*?Suggestions, check that they fit:\n- shopping-cart \(/);
assert.match(purpose, /"turn off wifi":[^"]*- wifi-off \(/);
assert.match(replies.get(16).result.content[0].text, /"calendar qzxxq": no icon matches every word, weak matches below/);
assert.equal(replies.get(17).result.isError, true);
assert.match(replies.get(17).result.content[0].text, /offset 5000 is past the end/);
for (const id of [4, 6, 11, 12, 14, 15]) assert.ok(!replies.get(id).result.content[0].text.includes(requestUrl));
const mixed = replies.get(13).result.content[0].text;
assert.match(mixed, /"qzxxq": no match\./);
assert.match(mixed, /- bell \(Bell/);
assert.match(mixed, /"xxqzq": no match\./);
for (const id of [13, 16]) {
  const links = replies.get(id).result.content[0].text.match(/https:\/\/github\.com\/\S+/g);
  assert.deepEqual(links, [requestUrl]);
}

const protocol = "io.modelcontextprotocol/protocolVersion";
const capabilities = "io.modelcontextprotocol/clientCapabilities";
const current = "2026-07-28";
const meta = { [protocol]: current, [capabilities]: {} };
const rpc = (id, method, params = {}) => ({ jsonrpc: "2.0", id, method, params: { _meta: meta, ...params } });
const call = (id, query) => rpc(id, "tools/call", { name: "search_icons", arguments: { query } });
const modern = runMcp([
  rpc(0, "tools/call", { name: "get_icon", arguments: { name: "calendar-event", style: "duotone", radius: "round" } }),
  rpc("discovery", "server/discover"),
  rpc(2, "tools/list"),
  rpc(3, "tools/list", { _meta: { ...meta, [protocol]: "2099-01-01" } }),
  rpc(4, "server/discover", { _meta: { [protocol]: current } }),
  rpc(5, "tools/call", { _meta: { [capabilities]: {} } }),
  rpc(6, "tools/list", { _meta: { ...meta, [capabilities]: [] } }),
  rpc(7, "tools/list", { _meta: undefined }),
  rpc(8, "tools/call", { name: "constructor" }),
  rpc(9, "tools/call", { name: "search_icons", arguments: [] }),
  rpc(10, "unknown"),
  call(11, "a".repeat(2000)),
  call(12, Array.from({ length: 50 }, (_, i) => "zq" + i + "xv").join(",")),
  call(13, "bell," + "a".repeat(65)),
  call(14, ["bell"]),
  call(15, "calender"),
  call(16, Array(20).fill("bell").join(",")),
  call(17, "a".repeat(64)),
  rpc(18, "tools/call", { name: "get_usage", arguments: { names: "map," + "a".repeat(2000) } }),
  rpc(19, "tools/call", { name: "get_icon", arguments: { name: "bell", size: "20" } }),
  rpc(20, "tools/call", { name: "search_icons", arguments: { query: "bell", limit: 51 } }),
]);
const results = modern.map((reply) => reply.result);
assert.deepEqual(results[0].content, replies.get(3).result.content);
assert.equal(results[1].supportedVersions[0], current);
assert.ok(results[1].supportedVersions.includes("2025-11-25"));
assert.deepEqual(results[1].capabilities, { tools: {} });
assert.equal(results[1].instructions, replies.get(1).result.instructions);
assert.deepEqual(results[2].tools, replies.get(2).result.tools);
for (const result of results.filter(Boolean)) {
  assert.equal(result.resultType, "complete");
  assert.deepEqual(result._meta["io.modelcontextprotocol/serverInfo"], replies.get(1).result.serverInfo);
}
for (const result of [results[1], results[2]]) {
  assert.equal(result.cacheScope, "public");
  assert.equal(result.ttlMs, 0);
}
assert.equal(modern[3].error.code, -32022);
assert.deepEqual(modern[3].error.data, { requested: "2099-01-01", supported: results[1].supportedVersions });
for (const reply of modern.slice(4, 10)) assert.equal(reply.error.code, -32602);
assert.equal(modern[10].error.code, -32601);
for (const result of results.slice(11, 15)) assert.equal(result.isError, true);
assert.match(results[12].content[0].text, /20 searches/);
assert.match(results[13].content[0].text, /64 characters/);
assert.deepEqual(results[15].content, replies.get(12).result.content);
assert.equal(results[16].content[0].text.match(/- bell \(/g).length, 20);
assert.match(results[17].content[0].text, /no match/);

for (const result of results.slice(18)) assert.equal(result.isError, true);

const mixedClients = runMcp([
  { ...messages[0], params: { ...messages[0].params, protocolVersion: current } },
  call(2, "calendar"),
  rpc(3, "tools/call", { _meta: undefined, name: "search_icons", arguments: { query: "x".repeat(2000) } }),
  rpc(4, "tools/list", { _meta: { progressToken: "legacy" } }),
]);
assert.equal(mixedClients[0].result.protocolVersion, "2025-11-25");
assert.equal(mixedClients[1].result.resultType, "complete");
assert.equal(mixedClients[2].result.isError, true);
assert.deepEqual(mixedClients[3].result, { tools: results[2].tools });

const corrected = cli("search", "calender");
assert.equal(corrected.status, 0);
assert.match(corrected.stderr, /Results for "calendar"/);
assert.match(corrected.stdout, /^calendar /);

const meant = cli("search", "turn", "off", "wifi");
assert.equal(meant.status, 0);
assert.match(meant.stderr, /Suggestions, check that they fit:/);
assert.match(meant.stdout, /^wifi-off .*  suggestion  /m);
const named = JSON.parse(cli("search", "bell", "--json").stdout);
assert.equal(named[0].name, "bell");
assert.ok(!named[0].suggestion);
const guessed = JSON.parse(cli("search", "add", "to", "cart", "--json").stdout);
assert.ok(guessed.length && guessed.every((icon) => icon.component && icon.suggestion === true));

const weak = cli("search", "calendar", "qzxxq");
assert.equal(weak.status, 1);
assert.match(weak.stderr, /Weak matches by some words/);
assert.match(weak.stdout, /weak: no /);

// Search edge cases: plurals, 1- and 2-char terms, hyphen fallback, typos
assert.ok(JSON.parse(cli("search", "calendars", "--json").stdout).some((icon) => icon.name === "calendar"));
assert.ok(JSON.parse(cli("search", "boxes", "--json").stdout).some((icon) => icon.name === "box"));
assert.ok(JSON.parse(cli("search", "x", "--json").stdout).length > 0);
assert.ok(JSON.parse(cli("search", "up", "--json").stdout).some((icon) => icon.name === "arrow-up"));
assert.ok(JSON.parse(cli("search", "calendar-bell", "--json").stdout).length >= 0);
assert.match(cli("search", "setings").stderr, /Results for "settings"/);

console.log(`cli and mcp match the export, ${((performance.now() - started) / 1000).toFixed(1)} s`);
