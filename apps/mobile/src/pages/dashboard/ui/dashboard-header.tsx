import { Stack } from "expo-router";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon, Menu, Spinner } from "@/shared/ui";

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  buttons: { flexDirection: "row" },
});

interface DashboardHeaderProps {
  isSyncing: boolean;
  onDelete: () => void;
  onRename: () => void;
  onSync: () => void;
  title: string;
}

const AndroidButtons = ({
  isSyncing,
  onDelete,
  onRename,
  onSync,
}: Omit<DashboardHeaderProps, "title">) => {
  const colors = useColors();

  return (
    <View style={styles.buttons}>
      <Pressable
        accessibilityLabel={m.dashboard_refresh()}
        accessibilityRole="button"
        accessibilityState={{ busy: isSyncing, disabled: isSyncing }}
        disabled={isSyncing}
        onPress={onSync}
        style={styles.button}
      >
        {isSyncing ? (
          <Spinner color={colors.foreground} />
        ) : (
          <Icon color={colors.foreground} name="sync" />
        )}
      </Pressable>
      <Menu
        actions={[
          { icon: "pencil", label: m.dashboard_rename(), onPress: onRename },
          {
            icon: "trash",
            isDestructive: true,
            label: m.dashboard_delete(),
            onPress: onDelete,
          },
        ]}
        label={m.dashboard_actions()}
      >
        <View style={styles.button}>
          <Icon color={colors.foreground} name="more-horizontal" />
        </View>
      </Menu>
    </View>
  );
};

export const DashboardHeader = ({
  title,
  ...actions
}: DashboardHeaderProps) => {
  const colors = useColors();
  const { isSyncing, onDelete, onRename, onSync } = actions;

  const renderAndroidButtons = () => <AndroidButtons {...actions} />;

  const buttons =
    Platform.OS === "ios"
      ? {
          unstable_headerRightItems: () => [
            {
              accessibilityLabel: m.dashboard_refresh(),
              disabled: isSyncing,
              icon: {
                name: "arrow.triangle.2.circlepath" as const,
                type: "sfSymbol" as const,
              },
              label: m.dashboard_refresh(),
              onPress: onSync,
              sharesBackground: false,
              tintColor: colors.foreground,
              type: "button" as const,
            },
            {
              accessibilityLabel: m.dashboard_actions(),
              icon: {
                name: "ellipsis" as const,
                type: "sfSymbol" as const,
              },
              label: m.dashboard_actions(),
              menu: {
                items: [
                  {
                    icon: {
                      name: "pencil" as const,
                      type: "sfSymbol" as const,
                    },
                    label: m.dashboard_rename(),
                    onPress: onRename,
                    type: "action" as const,
                  },
                  {
                    destructive: true,
                    icon: {
                      name: "trash" as const,
                      type: "sfSymbol" as const,
                    },
                    label: m.dashboard_delete(),
                    onPress: onDelete,
                    type: "action" as const,
                  },
                ],
              },
              sharesBackground: false,
              tintColor: colors.foreground,
              type: "menu" as const,
            },
          ],
        }
      : { headerRight: renderAndroidButtons };

  return (
    <Stack.Screen
      options={{
        headerLargeTitle: true,
        title,
        ...buttons,
      }}
    />
  );
};
