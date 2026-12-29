import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon, RowGroup, Text } from "@/shared/ui";

import { useFirstSteps } from "../model/use-first-steps";
import type { FirstStep } from "../model/use-first-steps";

const TEXT_INSET = 51;

const styles = StyleSheet.create({
  label: { flex: 1 },
  pressed: { opacity: 0.6 },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  section: { gap: 7, paddingTop: 6 },
  title: { paddingHorizontal: 16 },
});

const StepRow = ({ step }: { step: FirstStep }) => {
  const colors = useColors();
  const router = useRouter();
  const state = step.isDone
    ? m.first_steps_state_done()
    : m.first_steps_state_todo();

  return (
    <Pressable
      accessibilityLabel={`${step.label}, ${state}`}
      accessibilityRole="button"
      onPress={() => router.push(step.href)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Icon
        color={step.isDone ? colors.success : colors.mutedForeground}
        name={step.isDone ? "circle-check" : "circle"}
        size={23}
      />
      <Text style={styles.label}>{step.label}</Text>
      <Icon color={colors.mutedForeground} name="chevron-right" size={18} />
    </Pressable>
  );
};

export const FirstSteps = () => {
  const steps = useFirstSteps();

  return (
    <View style={styles.section}>
      <Text
        accessibilityRole="header"
        size="footnote"
        style={styles.title}
        tone="muted"
      >
        {m.mobile_home_first_steps({
          done: steps.filter(({ isDone }) => isDone).length,
          total: steps.length,
        })}
      </Text>
      <RowGroup separatorInset={TEXT_INSET}>
        {steps.map((step) => (
          <StepRow key={step.label} step={step} />
        ))}
      </RowGroup>
    </View>
  );
};
