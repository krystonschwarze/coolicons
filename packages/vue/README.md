# @coolicons/vue

<a href="https://coolicons.cool/?ref=npm-vue"><img src="https://raw.githubusercontent.com/krystonschwarze/coolicons/main/.github/assets/banner.png" alt="coolicons: Every icon for your next project. Free, wherever you build." width="100%"></a>

[coolicons](https://coolicons.cool/?ref=npm-vue) as Vue 3 components: 2,340 icons in five styles and three corner radii.

```sh
npm install @coolicons/vue
```

```vue
<script setup>
import { House } from "@coolicons/vue";
import { Folder } from "@coolicons/vue/bulk/round";
</script>

<template>
  <House :size="20" />
  <Folder :stroke-width="1.5" title="Projects" />
</template>
```

`@coolicons/vue` is Line in Regular. Other styles are in `@coolicons/vue/<style>` and `@coolicons/vue/<style>/<radius>`, with the styles `line`, `duocolor`, `duotone`, `fill`, `bulk` and the radii `sharp`, `regular`, `round`. `CooliconsIcon` from `@coolicons/vue/dynamic` renders any icon by name for pickers. `@coolicons/vue/meta` lists every name with its category and search keywords, without Vue.

The stroke scales with the icon and renders at `strokeWidth × size / 24` pixels. At 16 px the default draws a 1.33 px line, `:stroke-width="1.5"` draws it 1 px wide. At 12 px the default already draws 1 px, so keep it there.

Every release lists its new, renamed and redrawn icons in the [changelog](https://github.com/krystonschwarze/coolicons/blob/main/CHANGELOG.md).

Props, names and versions are described in the [coolicons repository](https://github.com/krystonschwarze/coolicons#readme). MIT license.
