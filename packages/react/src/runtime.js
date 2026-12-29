import { forwardRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";

const defaultPathsCache = new WeakMap();

function buildPathProps(paint, d, strokeWidth, secondaryColor, secondaryOpacity) {
  if (paint === 0) {
    return { d, stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth };
  }
  if (paint === 1) {
    return {
      d,
      stroke: secondaryColor != null ? secondaryColor : "currentColor",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      strokeOpacity: secondaryOpacity != null ? secondaryOpacity : 0.4,
      strokeWidth,
    };
  }
  if (paint === 2) {
    return { d, fill: "currentColor" };
  }
  const fill = secondaryColor != null ? secondaryColor : "currentColor";
  const fillOpacity = secondaryOpacity != null ? secondaryOpacity : paint === 3 ? 0.2 : 0.4;
  return { d, fill, fillOpacity };
}

function buildPaths(nodes, strokeWidth, secondaryColor, secondaryOpacity) {
  const len = nodes.length;
  if (len === 0) return null;
  if (len === 1) {
    return jsx("path", buildPathProps(nodes[0][0], nodes[0][1], strokeWidth, secondaryColor, secondaryOpacity));
  }
  return nodes.map(([paint, d]) => jsx("path", buildPathProps(paint, d, strokeWidth, secondaryColor, secondaryOpacity)));
}

function getDefaultPaths(nodes) {
  let cached = defaultPathsCache.get(nodes);
  if (cached === undefined) {
    cached = buildPaths(nodes, 2, undefined, undefined);
    defaultPathsCache.set(nodes, cached);
  }
  return cached;
}

function renderWithPaths(nodes, defaultPaths, props, ref) {
  const size = props.size === undefined ? 24 : props.size;
  const strokeWidth = props.strokeWidth === undefined ? 2 : props.strokeWidth;
  const title = props.title;
  const secondaryColor = props.secondaryColor;
  const secondaryOpacity = props.secondaryOpacity;
  const children = props.children;
  const labelled = title != null && title !== "";

  const paths =
    strokeWidth === 2 && secondaryColor == null && secondaryOpacity == null
      ? defaultPaths
      : buildPaths(nodes, strokeWidth, secondaryColor, secondaryOpacity);

  let svgChildren;
  let multi = false;
  if (!labelled && children === undefined) {
    svgChildren = paths;
    multi = Array.isArray(paths);
  } else {
    // Keep a fixed title slot so toggling title does not shift or remount user children.
    svgChildren = [labelled ? jsx("title", { children: title }) : null];
    if (Array.isArray(paths)) {
      for (let i = 0; i < paths.length; i++) svgChildren.push(paths[i]);
    } else if (paths !== null) {
      svgChildren.push(paths);
    }
    svgChildren.push(children);
    multi = true;
  }

  const svgProps = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    role: labelled ? "img" : undefined,
    "aria-hidden": labelled ? undefined : true,
  };
  for (const key in props) {
    if (
      Object.hasOwn(props, key) &&
      key !== "size" &&
      key !== "strokeWidth" &&
      key !== "title" &&
      key !== "secondaryColor" &&
      key !== "secondaryOpacity" &&
      key !== "children"
    ) {
      svgProps[key] = props[key];
    }
  }
  svgProps.ref = ref;
  svgProps.children = svgChildren;

  return multi ? jsxs("svg", svgProps) : jsx("svg", svgProps);
}

export function renderIcon(nodes, props, ref) {
  return renderWithPaths(nodes, getDefaultPaths(nodes), props, ref);
}

export function createIcon(displayName, nodes) {
  // Default <path> elements are lazily hoisted once per icon (note: React 19 dev
  // builds attach _owner to elements created during render; prod builds do not).
  let defaultPaths;
  const Icon = forwardRef((props, ref) => {
    if (defaultPaths === undefined) defaultPaths = buildPaths(nodes, 2, undefined, undefined);
    return renderWithPaths(nodes, defaultPaths, props, ref);
  });
  Icon.displayName = displayName;
  return Icon;
}
