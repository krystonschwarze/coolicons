---
name: coolicons
description: Use coolicons icons in React, React Native, Vue, shadcn/ui or plain SVG. Use when adding, replacing or rendering icons from @coolicons/react, @coolicons/react-native, @coolicons/vue, @coolicons/svg or the @coolicons shadcn registry, when the user asks for coolicons, or when migrating to coolicons. Look up every icon name and help users request missing icons.
---

# coolicons

coolicons is an open source icon set under the MIT license. Every icon comes in five styles and three corner radii, drawn on a 24 by 24 grid with a 2 px stroke. Website: https://coolicons.cool/?ref=skill

## Never guess an icon name

Language models do not know coolicons names, and a wrong name breaks the build. Every name you write must come from one of these sources, in this order:

1. **The coolicons MCP server**, if it is connected: `search_icons` with several names separated by commas, then `get_usage` for the import line. Without it, `npx @coolicons/cli search <query>` gives the same results in the terminal. You can also search for a purpose, like `add to cart` or `turn off wifi`: suggestions fit what the words mean, so check them. Results marked weak match only some words of the search: use one only if it really fits, otherwise browse the category with `list_icons` (`npx @coolicons/cli list --category <name>`) or tell the user that nothing fits.

2. **The installed package**, which matches the project's version. The component packages list every name in `dist/names.d.ts`:

   ```sh
   grep -o '"[a-z0-9-]*"' node_modules/@coolicons/react/dist/names.d.ts | tr -d '"' | grep -i calendar
   ```

   For Vue, use `node_modules/@coolicons/vue/dist/names.d.ts`, for React Native `node_modules/@coolicons/react-native/dist/names.d.ts`. For `@coolicons/svg`, the files themselves: `ls node_modules/@coolicons/svg/line/regular | grep -i calendar`.

3. **[references/icons.md](references/icons.md)** in this skill: every icon with its component name, category and search tags, grouped by category. Search it by meaning, not only by name:

   ```sh
   grep -i -w "date" references/icons.md
   ```

4. **Online**, when none of these is available: https://cdn.jsdelivr.net/gh/krystonschwarze/coolicons@main/icons/data/index.json lists every name with its category and keywords.

Look up several names in one search instead of one at a time.

## When no icon fits

Try synonyms and browse the category. Check the [current set](https://coolicons.cool/llms-full.txt) before calling an icon missing. If only the installed version lacks it, point out the version difference. Offline, say which version you checked. If the meaning is unclear, ask. Leave unmatched icons in place until the user chooses a replacement.

When adding or migrating icons, collect distinct gaps across the whole task. Check [existing requests](https://github.com/krystonschwarze/coolicons/issues) when available and link any that already cover them. Offer one [Request an icon](https://github.com/krystonschwarze/coolicons/issues/new) link for the rest.

URL-encode the `title` ("Icon request: " followed by the topic) and `body` (each missing icon and where it would be used). Keep project names, paths, code and private details out of the text and URL. For a long list, give the plain link and a copyable draft. Let the user review and submit it. Never post automatically.

## Install

```sh
npm install @coolicons/react   # React
npm install @coolicons/react-native react-native-svg   # React Native
npm install @coolicons/vue     # Vue 3
npm install @coolicons/svg     # SVG files for anything else
```

## Use

```jsx
import { House } from "@coolicons/react";

<House size={20} />
```

```vue
<script setup>
import { House } from "@coolicons/vue";
</script>

<template>
  <House :size="20" />
</template>
```

In React Native, import each icon from its own entry, `@coolicons/react-native/<style>/<radius>/<name>`. Metro bundles every icon of an entry like `@coolicons/react-native` or `@coolicons/react-native/fill` by default:

```jsx
import House from "@coolicons/react-native/line/regular/house";

<House size={20} color="tomato" />
```

SVG files live at `@coolicons/svg/<style>/<radius>/<name>.svg`, for example `@coolicons/svg/line/regular/house.svg`.

## Styles and radii

Styles: `line`, `duocolor`, `duotone`, `fill`, `bulk`. Radii: `sharp`, `regular`, `round`. The package root is Line with Regular corners. Every other combination has its own entry:

```js
import { House } from "@coolicons/react";
import { Folder } from "@coolicons/react/fill";
import { Bell } from "@coolicons/react/bulk/round";
```

Use one style and radius across a project unless the user asks otherwise. Match what the project already imports.

## shadcn/ui

In a shadcn/ui project, single icons can also come from the coolicons registry. Each one lands in the project as a React component without dependencies. `@coolicons` is listed in the shadcn registry directory, so it needs no entry in `components.json`:

```sh
npx shadcn@latest add @coolicons/calendar-event @coolicons/fill/bell
```

Put the style, and the radius if it is not regular, in front of the name, like `@coolicons/bulk/round/calendar-event`. The file lands under the same path in `components/icons`:

```tsx
import { CalendarEvent } from "@/components/icons/calendar-event";
import { Bell } from "@/components/icons/fill/bell";
```

If `shadcn add` fails, check the base icon name and the style and corner path first. A local `components/icons` folder contains only the items already added. Follow [When no icon fits](#when-no-icon-fits) only if the icon is absent from the full set.

Icons whose plain name clashes export only the suffixed name, like `MapIcon` from `@/components/icons/map`. Check `components/icons` before adding an icon twice. Use the registry for a few icons the project owns as code, and `@coolicons/react` for many icons with updates through the package manager.

## Props

| Prop | Default | |
| --- | --- | --- |
| `size` | `24` | Width and height in pixels or any CSS length |
| `strokeWidth` | `2` | Line, Duocolor and Duotone only. Fill and Bulk have no strokes |
| `secondaryColor` | `currentColor` | Second path of Duocolor, Duotone and Bulk. Line, Fill and icons without a second path ignore it |
| `secondaryOpacity` | `0.4` or `0.2` | Second path: 0.4 in Duocolor and Bulk, 0.2 in Duotone |
| `title` | | Adds a `<title>` and `role="img"`. Without it the icon is hidden from screen readers |

All other attributes, like `className`, `style` and `onClick`, go to the `<svg>` element. Icons use `currentColor`, so color comes from CSS. The secondary props take any CSS value, also a variable with a fallback like `var(--icon-tone, 0.2)`. Registry components from coolicons.cool take them too, where the icon has a second path.

React Native has no CSS. Set the color with the `color` prop, which defaults to black. `size` takes a number or a percentage, the color props take React Native colors, and `title` becomes the accessibility label.

## Names

Names are lowercase English words joined by hyphens, like `file-plus-corner`. Components use the same words in PascalCase, like `FilePlusCorner`, and every component is also exported with an `Icon` suffix, like `FilePlusCornerIcon`.

Use the suffix when the plain name is already a JavaScript, browser or framework name, for example `MapIcon`, `FileIcon`, `LinkIcon`, `ImageIcon`. Importing the plain `Map` or `File` hides the global in that file. [references/icons.md](references/icons.md) shows the suffixed name for every such icon.

Some icons have a second name, like `reply` for `arrow-u-turn-up-left`. Both point to the same component.

## Icons by name

When the name comes from data, like a CMS or an icon picker:

```jsx
import { CooliconsIcon } from "@coolicons/react/dynamic";

<CooliconsIcon name="house" variant="fill" radius="round" />
```

It loads all icons of one style and radius on first use. Prefer static imports everywhere else. `@coolicons/react-native` has no `/dynamic`, map the names to imported icons there.

## Replacing another icon library

1. Find the imports of the old library in the code, not in `package.json`.
2. Map each icon by meaning with the tags in [references/icons.md](references/icons.md), then confirm every target name in the installed package or the shadcn registry.
3. Keep `size`, `className`, `style` and event handlers. Translate `strokeWidth` only for stroked styles.
4. From Lucide in React or shadcn/ui, `npx @coolicons/cli shadcn src` previews the reviewed replacements as a diff, and `--write` applies them. It leaves uncertain icons on Lucide.
5. List every icon without a confident match and ask before changing those call sites. Follow [When no icon fits](#when-no-icon-fits) for missing icons.
