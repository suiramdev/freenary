import { Children, Fragment, isValidElement } from "react";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { RADIUS, useColors } from "@/shared/theme";

import { Text } from "./text";

const styles = StyleSheet.create({
  action: { justifyContent: "center", marginVertical: -11, minHeight: 44 },
  card: {
    borderRadius: RADIUS.group,
    overflow: "hidden",
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  group: { borderRadius: RADIUS.group, overflow: "hidden" },
  header: {
    alignItems: "baseline",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    marginBottom: 8,
  },
  pressed: { opacity: 0.6 },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  separator: { height: StyleSheet.hairlineWidth },
});

export interface HeaderAction {
  label: string;
  onPress: () => void;
}

export const LinkAction = ({ label, onPress }: HeaderAction) => (
  <Pressable
    accessibilityRole="button"
    hitSlop={8}
    onPress={onPress}
    style={({ pressed }) => [styles.action, pressed && styles.pressed]}
  >
    <Text size="callout" tone="tint" weight="medium">
      {label}
    </Text>
  </Pressable>
);

export const Card = ({
  action,
  children,
  style,
  title,
}: {
  action?: HeaderAction;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  title?: string;
}) => {
  const colors = useColors();

  return (
    <View style={[styles.card, { backgroundColor: colors.nativeGroup }, style]}>
      {title ? (
        <View style={styles.header}>
          <Text accessibilityRole="header" size="headline" weight="semibold">
            {title}
          </Text>
          {action ? <LinkAction {...action} /> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
};

export const SectionHeader = ({
  action,
  title,
}: {
  action?: HeaderAction;
  title: string;
}) => (
  <View style={styles.sectionHeader}>
    <Text accessibilityRole="header" size="section" weight="semibold">
      {title}
    </Text>
    {action ? <LinkAction {...action} /> : null}
  </View>
);

export const Separator = ({ inset = 0 }: { inset?: number }) => {
  const colors = useColors();

  return (
    <View
      style={[
        styles.separator,
        { backgroundColor: colors.nativeSeparator, marginLeft: inset },
      ]}
    />
  );
};

export const RowGroup = ({
  children,
  separatorInset = 16,
  style,
}: {
  children: ReactNode;
  separatorInset?: number;
  style?: StyleProp<ViewStyle>;
}) => {
  const colors = useColors();
  // oxlint-disable-next-line react/no-react-children -- the group draws a separator between the rows it is given
  const rows = Children.toArray(children);

  return (
    <View
      style={[styles.group, { backgroundColor: colors.nativeGroup }, style]}
    >
      {rows.map((row, index) => (
        <Fragment key={isValidElement(row) ? row.key : index}>
          {index > 0 ? <Separator inset={separatorInset} /> : null}
          {row}
        </Fragment>
      ))}
    </View>
  );
};
