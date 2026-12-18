import type { DefineComponent } from "vue";
import type { IconCategory, IconName } from "./names.js";
import type { IconProps, IconRadius, IconVariant } from "./types.js";

export type { IconCategory, IconName, IconProps, IconRadius, IconVariant };

export interface CooliconsIconProps extends IconProps {
  name: IconName;
  variant?: IconVariant;
  radius?: IconRadius;
}

export declare const CooliconsIcon: DefineComponent<CooliconsIconProps>;
export { icons, type IconMeta } from "./meta.js";
export declare function preload(variant?: IconVariant, radius?: IconRadius): Promise<void>;
