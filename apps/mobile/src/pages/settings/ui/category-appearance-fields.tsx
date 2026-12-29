import type { CategoryAppearance } from "@freenary/domain/categories";
import {
  CATEGORY_COLOR_VALUES,
  CATEGORY_ICON_NAMES,
} from "@freenary/domain/taxonomy";
import type { CategoryColor } from "@freenary/domain/taxonomy";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { appearanceColor, CategoryGlyph } from "@/entities/category";
import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Text } from "@/shared/ui";

import {
  CATEGORY_COLOR_LABELS,
  CATEGORY_ICON_LABELS,
} from "../lib/appearance-labels";

const styles = StyleSheet.create({
  choice: {
    alignItems: "center",
    borderColor: "transparent",
    borderRadius: 22,
    borderWidth: 2,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  choices: { flexDirection: "row", flexWrap: "wrap" },
  field: { gap: 7 },
  swatch: { borderRadius: 16, height: 32, width: 32 },
});

const GLYPH_SIZE = 34;

const Choices = ({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) => (
  <View
    accessibilityLabel={label}
    accessibilityRole="radiogroup"
    style={styles.field}
  >
    <Text size="small" weight="medium">
      {label}
    </Text>
    <View style={styles.choices}>{children}</View>
  </View>
);

const Choice = ({
  children,
  isSelected,
  label,
  onPress,
}: {
  children: ReactNode;
  isSelected: boolean;
  label: string;
  onPress: () => void;
}) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected }}
      onPress={onPress}
      style={[styles.choice, isSelected && { borderColor: colors.foreground }]}
    >
      {children}
    </Pressable>
  );
};

export const CategoryAppearanceFields = ({
  appearance,
  inherited,
  onChange,
}: {
  appearance: Pick<CategoryAppearance, "color" | "icon">;
  inherited: Pick<CategoryAppearance, "color" | "slot"> | null;
  onChange: (change: Partial<typeof appearance>) => void;
}) => {
  const colors = useColors();
  const swatchOf = (color: CategoryColor) =>
    appearanceColor({ color, icon: appearance.icon }, colors);

  return (
    <>
      {inherited === null ? (
        <Choices label={m.settings_field_color()}>
          {CATEGORY_COLOR_VALUES.map((color) => (
            <Choice
              isSelected={color === appearance.color}
              key={color}
              label={CATEGORY_COLOR_LABELS[color]()}
              onPress={() => onChange({ color })}
            >
              <View
                style={[styles.swatch, { backgroundColor: swatchOf(color) }]}
              />
            </Choice>
          ))}
        </Choices>
      ) : null}
      <Choices label={m.settings_field_icon()}>
        {CATEGORY_ICON_NAMES.map((icon) => (
          <Choice
            isSelected={icon === appearance.icon}
            key={icon}
            label={CATEGORY_ICON_LABELS[icon]()}
            onPress={() => onChange({ icon })}
          >
            <CategoryGlyph
              appearance={{ ...(inherited ?? appearance), icon }}
              size={GLYPH_SIZE}
            />
          </Choice>
        ))}
      </Choices>
    </>
  );
};
