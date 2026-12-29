import type { CategoryAppearance } from "@freenary/domain/categories";
import type { CategoryIconName } from "@freenary/domain/taxonomy";
import { StyleSheet, View } from "react-native";

import { useColors, useScheme, withAlpha } from "@/shared/theme";
import { Icon } from "@/shared/ui";
import type { IconName } from "@/shared/ui";

import { appearanceColor } from "../model/category-color";
import { useCategoryAppearance } from "../model/use-categories";

const ICON_BY_NAME = {
  AirplaneIcon: "plane",
  ArrowsLeftRightIcon: "arrow-left-right",
  BankIcon: "landmark",
  BitcoinIcon: "currency-bitcoin",
  BriefcaseIcon: "briefcase",
  CarIcon: "car",
  CashIcon: "banknote",
  ChartPieIcon: "chart-pie",
  CoinsIcon: "wallet",
  DotsThreeIcon: "more-horizontal",
  FilmSlateIcon: "clapperboard",
  FirstAidIcon: "first-aid",
  ForkKnifeIcon: "utensils",
  GraduationCapIcon: "graduation-cap",
  HouseIcon: "house",
  KeyIcon: "key",
  LightningIcon: "zap",
  PiggyBankIcon: "piggy-bank",
  PlantIcon: "sprout",
  ReceiptIcon: "receipt",
  RefundIcon: "undo-2",
  RepeatIcon: "repeat",
  ShieldCheckIcon: "shield-check",
  ShoppingBagIcon: "shopping-bag",
  ShoppingCartIcon: "shopping-cart",
  StorefrontIcon: "store",
  TrendUpIcon: "chart-line-up",
  UsersIcon: "users",
} as const satisfies Record<CategoryIconName, IconName>;

const styles = StyleSheet.create({
  circle: { alignItems: "center", flexShrink: 0, justifyContent: "center" },
});

const DEFAULT_SIZE = 40;
const GLYPH_RATIO = 0.45;
const WASH = { dark: 0.18, light: 0.13 } as const;

export const CategoryGlyph = ({
  appearance,
  size = DEFAULT_SIZE,
}: {
  appearance: CategoryAppearance;
  size?: number;
}) => {
  const colors = useColors();
  const scheme = useScheme();
  const color = appearanceColor(appearance, colors);

  return (
    <View
      style={[
        styles.circle,
        {
          backgroundColor: withAlpha(color, WASH[scheme]),
          borderRadius: size / 2,
          height: size,
          width: size,
        },
      ]}
    >
      <Icon
        color={color}
        filled
        name={ICON_BY_NAME[appearance.icon]}
        size={Math.round(size * GLYPH_RATIO)}
      />
    </View>
  );
};

export const CategoryIcon = ({
  category,
  size,
}: {
  category: string;
  size?: number;
}) => (
  <CategoryGlyph appearance={useCategoryAppearance(category)} size={size} />
);
