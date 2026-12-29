import type { UIMessage } from "ai";
import { StyleSheet, View } from "react-native";

import { useColors } from "@/shared/theme";
import { Text } from "@/shared/ui";

const styles = StyleSheet.create({
  bubble: { borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10 },
  row: { alignItems: "flex-end", paddingLeft: 56 },
});

export const questionText = (message: UIMessage): string =>
  message.parts
    .flatMap((part) => (part.type === "text" ? [part.text] : []))
    .join("\n\n");

export const Question = ({ text }: { text: string }) => {
  const colors = useColors();

  return (
    <View style={styles.row}>
      <View style={[styles.bubble, { backgroundColor: colors.nativeFill }]}>
        <Text selectable size="paragraph">
          {text}
        </Text>
      </View>
    </View>
  );
};
