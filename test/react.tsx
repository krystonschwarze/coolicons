import { Download, House, ImageIcon, LinkIcon, type IconProps } from "@coolicons/react";
import { House as FillHouse } from "@coolicons/react/fill/round";
import { Folder } from "@coolicons/react/bulk";
import { CooliconsIcon, icons, preload, type IconName } from "@coolicons/react/dynamic";
import { icons as meta, type IconCategory, type IconMeta } from "@coolicons/react/meta";

const props: IconProps = { size: 20, strokeWidth: 1.5, title: "Home", className: "icon" };
const ref = { current: null as SVGSVGElement | null };

export const elements = [
  <House {...props} ref={ref} />,
  <FillHouse size="1.5rem" />,
  <Folder aria-hidden={false} />,
  <Folder secondaryColor="var(--brand)" secondaryOpacity={0.6} />,
  <Folder secondaryOpacity="60%" style={{ color: "red" }} />,
  <ImageIcon />,
  <LinkIcon />,
  <Download />,
  <CooliconsIcon name="house" variant="fill" radius="round" />,
  <CooliconsIcon name="folder" variant="bulk" secondaryColor="tomato" />,
  // @ts-expect-error unknown icon name
  <CooliconsIcon name="no-such-icon" />,
  // @ts-expect-error unknown variant
  <CooliconsIcon name="house" variant="outline" />,
];

export const first: IconName = icons[0].name;
export const ready: Promise<void> = preload("bulk", "round");
export const entry: IconMeta = meta[0];
export const category: IconCategory = entry.category;
export const words: readonly string[] = entry.keywords;
export const lineFill: boolean = meta.some((icon) => icon.fillIsLine);
export const same: readonly IconMeta[] = icons;
