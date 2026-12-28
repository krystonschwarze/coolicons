# @coolicons/cli

<a href="https://coolicons.cool/?ref=npm-cli"><img src="https://raw.githubusercontent.com/krystonschwarze/coolicons/main/.github/assets/banner.png" alt="coolicons: Every icon for your next project. Free, wherever you build." width="100%"></a>

Search [coolicons](https://coolicons.cool/?ref=npm-cli) and copy them into your project from the terminal: 2,340 icons in five styles and three corner radii. No install, no dependencies, no network. The whole set ships inside the package.

```sh
npx @coolicons/cli search date
npx @coolicons/cli search turn off wifi
npx @coolicons/cli show calendar --style fill > calendar.svg
npx @coolicons/cli add calendar bell --style bulk --radius round --out src/icons
```

## Commands

| Command | |
| --- | --- |
| `search <query>` | Find icons by name, meaning or purpose, ranked like the search on coolicons.cool. Corrects typos like `calender` when nothing matches |
| `show <name>` | Print one icon's SVG to stdout |
| `add <name...>` | Write SVG files into a folder |
| `list` | Print every icon name |
| `shadcn [path]` | Preview a switch from Lucide in React or shadcn/ui |

| Option | |
| --- | --- |
| `-s, --style` | `line`, `duocolor`, `duotone`, `fill` or `bulk`. Default `line` |
| `-r, --radius` | `sharp`, `regular` or `round`. Default `regular` |
| `-o, --out` | Folder for `add`. Default `./icons` |
| `-l, --limit` | Results for `search`. Default 20 |
| `-c, --category` | Only one category, for `list` |
| `--size`, `--stroke` | Size and stroke width of the SVG. Default 24 and 2 |
| `--json` | Machine readable output for `search`, `list` and `shadcn` |

`show` and `list` write only their result to stdout, everything else goes to stderr, so you can pipe them:

```sh
npx @coolicons/cli list | grep chart
npx @coolicons/cli show mail --style fill | pbcopy
```

A search for a purpose, like `add to cart`, lists the icons that fit it as suggestions, apart from the real matches. With `--json` they carry `"suggestion": true`.

A name that does not exist suggests the closest ones: `show chekc` answers with `check`.

## Switch from Lucide

Run this in a React project, with or without shadcn/ui. Start with a preview. The first command shows a diff and leaves your files alone.

```sh
npx @coolicons/cli shadcn src
npm install @coolicons/react
npx @coolicons/cli shadcn src --write
```

The CLI updates named `lucide-react` imports and their uses. For example, `XIcon` becomes `CloseIcon`. It keeps local aliases, reports uncertain matches and leaves them on Lucide. Check your CSS for `.lucide` selectors and review any Lucide context providers. Run your type checks and review the diff before committing.

Keep `iconLibrary` set to `lucide` in `components.json`. Run the command again after `shadcn add`. Keep `lucide-react` installed while any code uses it. The CLI leaves your configuration and dependencies alone.

Use a file or folder to limit the scope, or `--cwd` to choose a project. The most common coolicons import sets the style and corners, with Line Regular as the default. Override them with `--style` and `--radius`. Run `--check` in CI to exit with code 1 when changes are available or 2 on error. Use `--json` for locations and skipped imports.

Commit first. Writing to a changed or untracked file requires `--force`. To undo the switch, restore the affected files from Git. Forced changes to uncommitted files have no automatic undo.

More in the [coolicons repository](https://github.com/krystonschwarze/coolicons#readme). MIT license.
