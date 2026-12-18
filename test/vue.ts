import { h } from "vue";
import { House, type IconProps } from "@coolicons/vue";
import { Folder } from "@coolicons/vue/bulk/round";
import { CooliconsIcon, icons, preload, type IconName } from "@coolicons/vue/dynamic";
import { icons as meta, type IconCategory, type IconMeta } from "@coolicons/vue/meta";

const props: IconProps = { size: 20, strokeWidth: 1.5, title: "Home" };

const tinted: IconProps = { secondaryColor: "var(--brand)", secondaryOpacity: 0.6 };

export const nodes = [
  h(House, props),
  h(Folder),
  h(Folder, tinted),
  h(CooliconsIcon, { name: "house", variant: "fill", radius: "round" }),
  h(CooliconsIcon, { name: "folder", variant: "bulk", secondaryOpacity: "60%" }),
];
export const first: IconName = icons[0].name;
export const ready: Promise<void> = preload();
export const entry: IconMeta = meta[0];
export const category: IconCategory = entry.category;
export const words: readonly string[] = entry.keywords;
export const lineFill: boolean = meta.some((icon) => icon.fillIsLine);
export const same: readonly IconMeta[] = icons;
