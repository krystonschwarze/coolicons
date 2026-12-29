import { defineComponent, shallowRef } from "vue";
import { loaders } from "./data/index.js";
import { ICON_PROPS, renderIcon } from "./runtime.js";

export { icons } from "./meta.js";

const chunks = new Map();
const EMPTY = [];

function chunkFor(variant, radius) {
  const key = `${variant}/${radius}`;
  if (!loaders[key]) return undefined;
  let chunk = chunks.get(key);
  if (!chunk) {
    chunk = { icons: shallowRef(), ready: undefined };
    chunks.set(key, chunk);
  }
  if (!chunk.icons.value && !chunk.ready) {
    chunk.ready = loaders[key]().then(
      (module) => {
        chunk.icons.value = module.default;
      },
      () => {
        chunk.ready = undefined;
      },
    );
  }
  return chunk;
}

export function preload(variant = "line", radius = "regular") {
  return chunkFor(variant, radius)?.ready ?? Promise.resolve();
}

export const CooliconsIcon = defineComponent({
  name: "CooliconsIcon",
  props: {
    name: { type: String, required: true },
    variant: { type: String, default: "line" },
    radius: { type: String, default: "regular" },
    ...ICON_PROPS,
  },
  setup(props, { slots }) {
    let icons;
    return () => {
      const chunk = chunkFor(props.variant, props.radius);
      icons = chunk && (chunk.icons.value ?? icons);
      return renderIcon(icons?.[props.name] ?? EMPTY, props, slots.default?.());
    };
  },
});
