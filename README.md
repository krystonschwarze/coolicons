<p align="center">
  <a href="https://coolicons.cool/?ref=github">
    <img src=".github/assets/banner.png" alt="coolicons: Every icon for your next project. Free, wherever you build." width="100%">
  </a>
</p>

<p align="center">
  1,900+ free icons in five styles, with sharp, regular or round corners,<br>
  for React, Vue, shadcn/ui, SVG and Figma.
</p>

<p align="center">
  <a href="https://coolicons.cool/icons?ref=github">Browse all icons</a> ·
  <a href="https://coolicons.cool/docs?ref=github">Docs</a> ·
  <a href="https://www.figma.com/community/file/800815864899415771">Figma file</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

<p align="center">
  <a href="https://github.com/krystonschwarze/coolicons/stargazers"><img src="https://img.shields.io/github/stars/krystonschwarze/coolicons?label=stars&color=ffd000" alt="GitHub stars"></a>
  <a href="https://www.figma.com/community/file/800815864899415771"><img src="https://img.shields.io/badge/Figma-500k%2B%20downloads-ffd000" alt="500k+ downloads on Figma Community"></a>
  <a href="https://www.npmjs.com/package/@coolicons/react"><img src="https://img.shields.io/npm/v/@coolicons/react?label=npm&color=ffd000" alt="npm version"></a>
  <a href="packages/flutter"><img src="https://img.shields.io/badge/Flutter-icon%20fonts-ffd000?logo=flutter" alt="Flutter icon fonts"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-ffd000" alt="MIT license"></a>
</p>

| 1,900+ | 5 | 3 | 28,000+ | 500k+ |
| :---: | :---: | :---: | :---: | :---: |
| icons in 33 categories | styles, Line to Bulk | corners, sharp to round | SVG files | Figma downloads |

## Why coolicons

**Icons that match your interface.** Each icon comes in Line, Duocolor, Duotone, Fill and Bulk, with sharp, regular or round corners. A rounded app gets round icons, a sharp dashboard gets sharp ones, and you can change your mind later without touching a single drawing.

**Sharp at 24 pixels.** The icons sit on a 24 by 24 grid with a 2 px stroke. Lines and corners land on whole pixels, so edges stay crisp at their native size.

**Where you work.** Find and adjust icons on [coolicons.cool](https://coolicons.cool/?ref=github), use the Figma file, or install the packages below. Coding agents get an MCP server, a CLI and a skill, so they look names up instead of guessing.

## Made by

[Kryston Schwarze](https://krystonschwarze.com), design engineer from Germany, drawing icons since 2018.

[Website](https://krystonschwarze.com) · [LinkedIn](https://www.linkedin.com/in/kryston-schwarze-1b4789180/) · [X](https://x.com/KrystonSchwarze)

## Figma

The [coolicons file on Figma Community](https://www.figma.com/community/file/800815864899415771) has the whole set as components, with style and corners as properties.

<!-- Check against the finished Community file before publishing. -->

<!-- Plugin: the generator adds "Get the plugin" with the Community link once FIGMA_PLUGIN_URL is set. -->

## Packages

| Package | |
| --- | --- |
| [`@coolicons/react`](packages/react) | React components |
| [`@coolicons/vue`](packages/vue) | Vue 3 components |
| [`@coolicons/svg`](packages/svg) | SVG files and a manifest for everything else |
| [`@coolicons/cli`](packages/cli) | Search and copy icons from the terminal |
| [`@coolicons/mcp`](packages/mcp) | MCP server for coding agents |
| [`coolicons_iconfont`](packages/flutter) | Flutter layered icon fonts (all styles and radii) |

## React

```sh
npm install @coolicons/react
```

```jsx
import { House } from "@coolicons/react";

export function Home() {
  return <House size={20} />;
}
```

## Vue

```sh
npm install @coolicons/vue
```

```vue
<script setup>
import { House } from "@coolicons/vue";
</script>

<template>
  <House :size="20" />
</template>
```

## Flutter

After the first pub.dev release, install the hosted package with `flutter pub add coolicons_iconfont:^5.5.0`. Until then, use the local checkout as described below.

The Flutter package includes all five styles and three corner radii. It requires Flutter 3.27 or newer and Dart 3.6 or newer.

The package is currently available in the local checkout and has not been published on pub.dev. Add it to your app's `pubspec.yaml`, replacing the path with the location of your checkout:

```yaml
dependencies:
  coolicons_iconfont:
    path: /absolute/path/to/coolicons/packages/flutter
```

From your Flutter app directory, install the dependency:

```sh
flutter pub get
```

Import the library and choose the style, corners and size for each icon:

```dart
import 'package:coolicons_iconfont/coolicons_iconfont.dart';
import 'package:flutter/material.dart';

const homeIcon = CooliconsIcon(
  Coolicons.houseIcon,
  variant: CooliconsVariant.duotone,
  radius: CooliconsRadius.round,
  size: 32,
  color: Colors.teal,
  secondaryColor: Colors.orange,
  secondaryOpacity: 0.3,
);
```

Fonts are registered by the package; no manual font configuration is needed in your app. See the [Flutter package README](packages/flutter/README.md) for all properties, name lookup and the interactive example.

## SVG

```sh
npm install @coolicons/svg
```

Every icon is a file at `@coolicons/svg/<style>/<radius>/<name>.svg`, for example `@coolicons/svg/line/regular/house.svg`. `manifest.json` lists each icon with its category and a fingerprint per file. Each release on GitHub also has all files as a zip.

## Styles and radii

| Style | |
| --- | --- |
| `line` | Strokes |
| `duocolor` | Strokes with a lighter second stroke |
| `duotone` | Strokes over a light tone |
| `fill` | Solid shapes |
| `bulk` | Solid shapes over a light tone |

Each style comes with `sharp`, `regular` and `round` corners. The package root is Line with Regular corners. Every other combination has its own entry, and only the icons you import end up in your bundle:

```js
import { House } from "@coolicons/react";
import { Folder } from "@coolicons/react/fill";
import { Bell } from "@coolicons/react/bulk/round";
```

Icons use `currentColor` and take the text color around them.

## Props

| Prop | Default | |
| --- | --- | --- |
| `size` | `24` | Width and height in pixels or any CSS length |
| `strokeWidth` | `2` | Stroke width of Line, Duocolor and Duotone. Fill and Bulk have no strokes |
| `secondaryColor` | `currentColor` | Color of the second path in Duocolor, Duotone and Bulk. Line, Fill and icons without a second path ignore it |
| `secondaryOpacity` | `0.4` or `0.2` | Opacity of the second path: 0.4 in Duocolor and Bulk, 0.2 in Duotone |
| `title` | | Adds a `<title>` and `role="img"`. Without a title the icon is hidden from screen readers |

All other attributes go to the `<svg>` element.

Both secondary props take any CSS value, also variables, so the second path can follow your theme. Give the variable a fallback, because an unset variable does not fall back to the default.

```jsx
<CalendarEvent secondaryOpacity="var(--icon-tone, 0.2)" />
```

```css
.dark {
  --icon-tone: 0.4;
}
```

## Names

Names are lowercase English words joined by hyphens, like `file-plus-corner`. Components use the same words in PascalCase, like `FilePlusCorner`, and are also exported with an `Icon` suffix, like `FilePlusCornerIcon`. Both names always work.

Use the plain name unless JavaScript, the browser or a framework already uses it. `Map` is a JavaScript global, `File` a browser global and `Link` a component in Next.js and React Router. Importing an icon with such a name hides the original in that file, so `value instanceof File` quietly stops working. For these icons, use the suffix:

`ActivityIcon`, `BluetoothIcon`, `ClipboardIcon`, `CodeIcon`, `ComponentIcon`, `FenceIcon`, `FileIcon`, `FontIcon`, `FunctionIcon`, `GamepadIcon`, `HistoryIcon`, `ImageIcon`, `InfinityIcon`, `KeyboardIcon`, `LabelIcon`, `LinkIcon`, `LockIcon`, `MapIcon`, `ModalIcon`, `NavigationIcon`, `OptionIcon`, `PresentationIcon`, `RouteIcon`, `RouterIcon`, `ScrollIcon`, `SettingsIcon`, `ShareIcon`, `TextIcon`, `TransitionIcon`, `WindowIcon`

The list covers the globals of JavaScript, browsers, Node, Deno, Bun and React Native, and the exports of React, Next.js, React Router, TanStack Router, React Native, Expo Router, Vue, Vue Router, Solid, Svelte, Preact, Angular, Astro, Qwik, Lit, Inertia and Gatsby.

Some icons have a second name, like `reply` for `arrow-u-turn-up-left`. Both point to the same component.

## Icons by name

When the icon comes from data, like in a CMS or an icon picker, `CooliconsIcon` renders it by its name. It loads all icons of one style and radius on first use, about 60 KB gzipped for Line and 230 KB for Bulk.

```jsx
import { CooliconsIcon, icons } from "@coolicons/react/dynamic";

<CooliconsIcon name="house" variant="fill" radius="round" />
```

`icons` lists every name with its category, `preload(variant, radius)` loads a style ahead of time.

## Coding agents

Agents do not know coolicons names from their training data. Three tools let them look names up instead of guessing:

| | |
| --- | --- |
| [`@coolicons/mcp`](packages/mcp) | MCP server with search, SVG source and imports: `claude mcp add coolicons -- npx -y @coolicons/mcp` |
| [`@coolicons/cli`](packages/cli) | Search and copy icons from the terminal: `npx @coolicons/cli search date` |
| [Skill](skills/coolicons) | Teaches agents the packages and naming rules: `npx skills add krystonschwarze/coolicons` |

All three work offline, the whole set ships with them.

## Versions

All packages share one version. From 5.0.0 on, a major version removes or renames icons, a minor version adds icons and can redraw some, and a patch redraws icons or changes categories. A renamed icon keeps its old name until the next major version.

## Brand icons

The brand icons show logos of other companies. The trademarks belong to their owners. The MIT license covers the drawing, not the trademark. If you use a logo, follow the brand guidelines of its owner.

## License

MIT © [Kryston Schwarze](https://krystonschwarze.com)
