"use client";
import { forwardRef, useSyncExternalStore } from "react";
import { loaders } from "./data/index.js";
import { renderIcon } from "./runtime.js";

export { icons } from "./meta.js";

const chunks = new Map();
const EMPTY = [];
const noop = () => {};
const noopSubscribe = () => noop;
const getUndefined = () => undefined;

function chunkFor(variant, radius) {
  const key = `${variant}/${radius}`;
  if (!loaders[key]) return undefined;
  let chunk = chunks.get(key);
  if (!chunk) {
    const listeners = new Set();
    chunk = {
      icons: undefined,
      ready: undefined,
      listeners,
      subscribe(listener) {
        if (chunk.icons !== undefined) return noop;
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
      snapshot() {
        return chunk.icons;
      },
    };
    chunks.set(key, chunk);
  }
  if (!chunk.icons && !chunk.ready) {
    chunk.ready = loaders[key]().then(
      (module) => {
        chunk.icons = module.default;
        for (const listener of chunk.listeners) listener();
        chunk.listeners.clear();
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

export const CooliconsIcon = forwardRef(function CooliconsIcon({ name, variant = "line", radius = "regular", ...props }, ref) {
  const chunk = chunkFor(variant, radius);
  const icons = useSyncExternalStore(
    chunk ? chunk.subscribe : noopSubscribe,
    chunk ? chunk.snapshot : getUndefined,
    chunk ? chunk.snapshot : getUndefined,
  );
  return renderIcon(icons?.[name] ?? EMPTY, props, ref);
});
