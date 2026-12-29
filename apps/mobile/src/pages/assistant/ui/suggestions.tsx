import { Pressable, StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Text } from "@/shared/ui";

const SUGGESTIONS = [
  m.assistant_suggestion_spending,
  m.assistant_suggestion_cash_flow,
  m.assistant_suggestion_recurring,
  m.ask_suggestion_dashboard,
];

const styles = StyleSheet.create({
  disabled: { opacity: 0.5 },
  list: { alignItems: "flex-start", gap: 8 },
  pressed: { opacity: 0.6 },
  suggestion: {
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
    maxWidth: "100%",
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
});

export const Suggestions = ({
  isDisabled,
  onAsk,
}: {
  isDisabled: boolean;
  onAsk: (question: string) => void;
}) => {
  const colors = useColors();

  return (
    <View style={styles.list}>
      {SUGGESTIONS.map((suggestion) => {
        const question = suggestion();

        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isDisabled }}
            disabled={isDisabled}
            key={question}
            onPress={() => onAsk(question)}
            style={({ pressed }) => [
              styles.suggestion,
              {
                backgroundColor: colors.nativeGroup,
                borderColor: colors.border,
              },
              pressed && styles.pressed,
              isDisabled && styles.disabled,
            ]}
          >
            <Text size="callout" weight="medium">
              {question}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};
