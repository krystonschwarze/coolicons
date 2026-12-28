# @coolicons/mcp

<a href="https://coolicons.cool/?ref=npm-mcp"><img src="https://raw.githubusercontent.com/krystonschwarze/coolicons/main/.github/assets/banner.png" alt="coolicons: Every icon for your next project. Free, wherever you build." width="100%"></a>

An MCP server for [coolicons](https://coolicons.cool/?ref=npm-mcp). Lets a coding agent search 2,340 icons in five styles and three corner radii, read an icon's SVG and get the right import, without guessing names.

## Install

Claude Code:

```sh
claude mcp add coolicons -- npx -y @coolicons/mcp
```

Any other client that speaks MCP over stdio:

```json
{
  "mcpServers": {
    "coolicons": {
      "command": "npx",
      "args": ["-y", "@coolicons/mcp"]
    }
  }
}
```

No API key, no network. The whole set ships inside the package.

The server supports [MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning) over stdio. Clients can discover tools with `server/discover` and `tools/list` or call them directly with per-request metadata. Older clients can still use `initialize`.

## Tools

| Tool | What it does |
| --- | --- |
| `describe_set` | Counts, styles, radii, categories, packages and naming rules. Worth calling first |
| `search_icons` | Find icons by name, meaning or purpose. Send up to 20 searches per call, separated by commas, with up to 64 characters each |
| `list_icons` | Browse one category a page at a time, to compare every option in a theme |
| `get_icon` | SVG source of one icon in any style and corner radius, with size and stroke width |
| `get_usage` | Install command and import code for React, Vue, SVG or the shadcn/ui registry, with the entry for the chosen style and radius |

Split longer lists into several calls. The server reports an error for an oversized query and never silently drops a search.

A name that does not exist is answered with the closest names, so a typo resolves in one turn. A search word with a typo, like `calender`, is corrected when nothing matches, and the reply names the correction. A search for a purpose, like `add to cart` or `turn off wifi`, lists the icons that fit it as suggestions, apart from the real matches. When no icon matches every word of a search, the best partial matches come back marked weak, with the words they miss. Names that clash with JavaScript or browser globals, like `map` or `file`, come back with the `Icon` suffix (`MapIcon`).

If an icon is missing, your agent can draft one [icon request](https://github.com/krystonschwarze/coolicons/issues/new) for all the gaps in a migration or integration. The server never sends searches to GitHub. You review the draft and decide whether to post it.

More in the [coolicons repository](https://github.com/krystonschwarze/coolicons#readme). MIT license.
