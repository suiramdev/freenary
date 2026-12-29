import { Stack } from "expo-router";
import { Platform, Pressable, StyleSheet } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon } from "@/shared/ui";

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 44,
  },
});

const BackButton = ({ onPress }: { onPress: () => void }) => {
  const colors = useColors();

  return (
    <Pressable
      accessibilityLabel={m.onboarding_back()}
      accessibilityRole="button"
      onPress={onPress}
      style={styles.button}
    >
      <Icon color={colors.foreground} name="chevron-left" />
    </Pressable>
  );
};

const backButton = (onPress: () => void) => {
  const renderBackButton = () => <BackButton onPress={onPress} />;

  return renderBackButton;
};

export const StepHeader = ({
  count,
  onBack,
  place,
}: {
  count: number;
  onBack: () => void;
  place: number;
}) => {
  const colors = useColors();

  return (
    <Stack.Screen
      options={{
        headerSearchBarOptions: undefined,
        headerShown: true,
        headerStyle: { backgroundColor: colors.nativeGround },
        title: m.mobile_onboarding_progress({ count, step: place }),
        ...(Platform.OS === "ios"
          ? {
              unstable_headerLeftItems: () => [
                {
                  accessibilityLabel: m.onboarding_back(),
                  icon: {
                    name: "chevron.backward" as const,
                    type: "sfSymbol" as const,
                  },
                  label: m.onboarding_back(),
                  onPress: onBack,
                  tintColor: colors.foreground,
                  type: "button" as const,
                },
              ],
            }
          : { headerLeft: backButton(onBack) }),
      }}
    />
  );
};
