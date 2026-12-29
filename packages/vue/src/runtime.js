import { createVNode } from "vue";

export const ICON_PROPS = {
  size: { type: [Number, String], default: 24 },
  strokeWidth: { type: [Number, String], default: 2 },
  title: { type: String, default: undefined },
  secondaryColor: { type: String, default: undefined },
  secondaryOpacity: { type: [Number, String], default: undefined },
};

const defaultPropsCache = new WeakMap();

function buildPathProps(paint, d, strokeWidth, secondaryColor, secondaryOpacity) {
  if (paint === 0) {
    return { d, stroke: "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": strokeWidth };
  }
  if (paint === 1) {
    return {
      d,
      stroke: secondaryColor != null ? secondaryColor : "currentColor",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "stroke-opacity": secondaryOpacity != null ? secondaryOpacity : 0.4,
      "stroke-width": strokeWidth,
    };
  }
  if (paint === 2) {
    return { d, fill: "currentColor" };
  }
  const fill = secondaryColor != null ? secondaryColor : "currentColor";
  const fillOpacity = secondaryOpacity != null ? secondaryOpacity : paint === 3 ? 0.2 : 0.4;
  return { d, fill, "fill-opacity": fillOpacity };
}

function buildDefaultProps(nodes) {
  return nodes.map(([paint, d]) => buildPathProps(paint, d, 2, undefined, undefined));
}

function getDefaultProps(nodes) {
  let cached = defaultPropsCache.get(nodes);
  if (cached === undefined) {
    cached = buildDefaultProps(nodes);
    defaultPropsCache.set(nodes, cached);
  }
  return cached;
}

function renderWithDefaultProps(nodes, defaultProps, props, children) {
  const size = props.size === undefined ? 24 : props.size;
  const strokeWidth = props.strokeWidth === undefined ? 2 : props.strokeWidth;
  const title = props.title;
  const secondaryColor = props.secondaryColor;
  const secondaryOpacity = props.secondaryOpacity;
  const labelled = title != null && title !== "";
  const isDefault = strokeWidth === 2 && secondaryColor == null && secondaryOpacity == null;
  const len = nodes.length;

  let vnodes;
  if (!labelled && children === undefined) {
    if (len === 0) {
      vnodes = null;
    } else {
      vnodes = new Array(len);
      for (let i = 0; i < len; i++) {
        vnodes[i] = createVNode(
          "path",
          isDefault ? defaultProps[i] : buildPathProps(nodes[i][0], nodes[i][1], strokeWidth, secondaryColor, secondaryOpacity),
        );
      }
    }
  } else {
    vnodes = [labelled ? createVNode("title", null, title) : null];
    for (let i = 0; i < len; i++) {
      vnodes.push(
        createVNode(
          "path",
          isDefault ? defaultProps[i] : buildPathProps(nodes[i][0], nodes[i][1], strokeWidth, secondaryColor, secondaryOpacity),
        ),
      );
    }
    vnodes.push(children);
  }

  return createVNode(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      role: labelled ? "img" : undefined,
      "aria-hidden": labelled ? undefined : "true",
    },
    vnodes,
  );
}

export function renderIcon(nodes, props, children) {
  return renderWithDefaultProps(nodes, getDefaultProps(nodes), props, children);
}

export function createIcon(displayName, nodes) {
  // Cache immutable default path prop objects (not VNodes, which capture
  // currentRenderingInstance and would retain the first app context).
  let defaultProps;
  const Icon = (props, { slots }) => {
    if (defaultProps === undefined) defaultProps = buildDefaultProps(nodes);
    return renderWithDefaultProps(nodes, defaultProps, props, slots.default?.());
  };
  Icon.props = ICON_PROPS;
  Icon.displayName = displayName;
  return Icon;
}
