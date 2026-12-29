import { PlatformColor } from "react-native";
import type { Svg } from "react-native-svg";
import { Download, House, ImageIcon, LinkIcon, type IconProps } from "@coolicons/react-native";
import { Folder } from "@coolicons/react-native/bulk";
import { House as FillHouse } from "@coolicons/react-native/fill/round";
import Bell, { type IconComponent } from "@coolicons/react-native/line/regular/bell";
import { icons, type IconCategory, type IconMeta, type IconName } from "@coolicons/react-native/meta";

const props: IconProps = { size: 20, strokeWidth: 1.5, color: "tomato", title: "Home", testID: "home" };
const ref = { current: null as Svg | null };

export const elements = [
  <House {...props} ref={ref} />,
  <FillHouse size="50%" />,
  <Folder color={PlatformColor("label")} secondaryColor={PlatformColor("link")} secondaryOpacity={0.6} />,
  <Folder secondaryOpacity="60%" style={{ margin: 4 }} accessibilityLabel="Projects" />,
  <ImageIcon />,
  <LinkIcon />,
  <Download />,
  <Bell color="#fff" />,
  // @ts-expect-error React Native has no class names
  <House className="icon" />,
];

export const single: IconComponent = Bell;
export const entry: IconMeta = icons[0];
export const first: IconName = entry.name;
export const category: IconCategory = entry.category;
export const words: readonly string[] = entry.keywords;
