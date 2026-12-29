# @coolicons/react-native

<a href="https://coolicons.cool/?ref=npm-react-native"><img src="https://raw.githubusercontent.com/krystonschwarze/coolicons/main/.github/assets/banner.png" alt="coolicons: Every icon for your next project. Free, wherever you build." width="100%"></a>

[coolicons](https://coolicons.cool/?ref=npm-react-native) as React Native components: 2,340 icons in five styles and three corner radii, drawn with [react-native-svg](https://github.com/software-mansion/react-native-svg).

```sh
npm install @coolicons/react-native react-native-svg
```

With Expo, use `npx expo install react-native-svg` to get the version that fits your SDK.

```jsx
import House from "@coolicons/react-native/line/regular/house";
import Folder from "@coolicons/react-native/bulk/round/folder";

<House size={20} color="tomato" />
<Folder color="#2563eb" title="Projects" />
```

Every icon has its own entry at `@coolicons/react-native/<style>/<radius>/<name>`, with the styles `line`, `duocolor`, `duotone`, `fill`, `bulk` and the radii `sharp`, `regular`, `round`. Metro only bundles the icons you import this way.

The imports of `@coolicons/react` work too, like `import { House } from "@coolicons/react-native"` or `import { Folder } from "@coolicons/react-native/bulk/round"`. Metro does not remove unused exports by default, so each of these entries puts all of its 2,340 icons into your app, 2 to 3 MB. Use them only with [tree shaking](https://docs.expo.dev/guides/tree-shaking/) turned on. `@coolicons/react-native/meta` lists every name with its category and search keywords.

React Native has no `currentColor` to inherit, so icons are black unless you set `color`. It takes any React Native color, also `PlatformColor`, and so does `secondaryColor`. `title` sets the accessibility label. Without a title the icon is hidden from screen readers. All other props go to the `<Svg>` element.

The stroke scales with the icon and renders at `strokeWidth × size / 24` pixels. At 16 px the default draws a 1.33 px line, `strokeWidth={1.5}` draws it 1 px wide. At 12 px the default already draws 1 px, so keep it there.

There is no `CooliconsIcon` by name as in `@coolicons/react/dynamic`: Metro puts lazy imports into the app as well, so it would ship every icon in every style. Map your names to imported icons instead.

The entries need package exports, which Metro resolves by default since React Native 0.79 and Expo SDK 53.

Every release lists its new, renamed and redrawn icons in the [changelog](https://github.com/krystonschwarze/coolicons/blob/main/CHANGELOG.md).

Props, names and versions are described in the [coolicons repository](https://github.com/krystonschwarze/coolicons#readme). MIT license.
