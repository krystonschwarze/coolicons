import { createElement, forwardRef } from "react";
import { Path, Svg } from "react-native-svg";

const STROKE = { stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" };
const PAINTS = [
  STROKE,
  { ...STROKE, strokeOpacity: 0.4 },
  { fill: "currentColor" },
  { fill: "currentColor", fillOpacity: 0.2 },
  { fill: "currentColor", fillOpacity: 0.4 },
];
const SECONDARY = [null, ["stroke", "strokeOpacity"], null, ["fill", "fillOpacity"], ["fill", "fillOpacity"]];

function pathProps(paint, strokeWidth, secondaryColor, secondaryOpacity) {
  const props = paint < 2 ? { ...PAINTS[paint], strokeWidth } : { ...PAINTS[paint] };
  const layer = SECONDARY[paint];
  if (layer && secondaryColor != null) props[layer[0]] = secondaryColor;
  if (layer && secondaryOpacity != null) props[layer[1]] = secondaryOpacity;
  return props;
}

function renderIcon(nodes, { size = 24, color = "black", strokeWidth = 2, title, accessibilityLabel = title, secondaryColor, secondaryOpacity, children, ...rest }, ref) {
  const labelled = accessibilityLabel != null && accessibilityLabel !== "";
  return createElement(
    Svg,
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      color,
      ...(labelled ? { accessible: true, accessibilityRole: "image", accessibilityLabel } : { "aria-hidden": true }),
      ...rest,
      ref,
    },
    ...nodes.map(([paint, d]) => createElement(Path, { d, ...pathProps(paint, strokeWidth, secondaryColor, secondaryOpacity) })),
    children,
  );
}

export function createIcon(displayName, nodes) {
  const Icon = forwardRef((props, ref) => renderIcon(nodes, props, ref));
  Icon.displayName = displayName;
  return Icon;
}
