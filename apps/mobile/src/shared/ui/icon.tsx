import { lineIconMarkup } from "kubai-icons/runtime";
import { SvgXml } from "react-native-svg";

import { stillIconMarkup } from "./icon-markup";
import { ICONS } from "./icons";
import type { IconName } from "./icons";

export type { IconName } from "./icons";

const VIEW_BOX = "0 0 24 24";

const rendered = new Map<string, string>();

const xmlOf = (name: IconName, filled: boolean): string => {
  const key = `${name}-${filled}`;
  const known = rendered.get(key);

  if (known !== undefined) {
    return known;
  }

  const icon = ICONS[name];
  const markup = stillIconMarkup(
    lineIconMarkup(icon, filled ? { variant: "fill" } : {})
  ).replaceAll("__K__", key);

  const xml = `<svg viewBox="${icon.viewBox ?? VIEW_BOX}" fill="none">${markup}</svg>`;

  rendered.set(key, xml);

  return xml;
};

export const Icon = ({
  color,
  filled = false,
  name,
  size = 22,
}: {
  color: string;
  filled?: boolean;
  name: IconName;
  size?: number;
}) => (
  <SvgXml
    accessible={false}
    color={color}
    height={size}
    width={size}
    xml={xmlOf(name, filled)}
  />
);
