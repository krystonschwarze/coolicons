import type { ForwardRefExoticComponent, RefAttributes } from "react";
import type { ColorValue } from "react-native";
import type { Svg, SvgProps } from "react-native-svg";

export type IconVariant = "line" | "duocolor" | "duotone" | "fill" | "bulk";
export type IconRadius = "sharp" | "regular" | "round";

export interface IconProps extends SvgProps {
  size?: number | string;
  color?: ColorValue;
  strokeWidth?: number | string;
  title?: string;
  secondaryColor?: ColorValue;
  secondaryOpacity?: number | string;
}

export type IconComponent = ForwardRefExoticComponent<IconProps & RefAttributes<Svg>>;
