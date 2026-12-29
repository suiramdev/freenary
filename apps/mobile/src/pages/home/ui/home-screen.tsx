import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import type { ReactNode } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { queryClient } from "@/shared/api";
import { HERO, ON_HERO, useColors } from "@/shared/theme";
import type { HeroTone } from "@/shared/ui";

const PULL_ROOM = 800;

const styles = StyleSheet.create({
  body: {
    gap: 16,
    paddingBottom: 120,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  pullRoom: {
    height: PULL_ROOM,
    left: 0,
    position: "absolute",
    right: 0,
    top: -PULL_ROOM,
  },
  screen: { flex: 1 },
  statusBar: { left: 0, position: "absolute", right: 0, top: 0 },
});

export const HomeScreen = ({
  children,
  hero,
  tone,
}: {
  children: ReactNode;
  hero: ReactNode;
  tone: HeroTone;
}) => {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [heroHeight, setHeroHeight] = useState(0);
  const [isPastHero, setIsPastHero] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [heroColor] = HERO[tone];

  const refresh = async () => {
    setIsRefreshing(true);
    await queryClient.refetchQueries({ type: "active" });
    setIsRefreshing(false);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.nativeGround }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        onScroll={({ nativeEvent }) =>
          setIsPastHero(nativeEvent.contentOffset.y > heroHeight - insets.top)
        }
        refreshControl={
          <RefreshControl
            onRefresh={() => {
              void refresh();
            }}
            progressViewOffset={insets.top}
            refreshing={isRefreshing}
            tintColor={ON_HERO}
          />
        }
      >
        <View style={[styles.pullRoom, { backgroundColor: heroColor }]} />
        <View
          onLayout={({ nativeEvent }) =>
            setHeroHeight(nativeEvent.layout.height)
          }
        >
          {hero}
        </View>
        <View style={styles.body}>{children}</View>
      </ScrollView>
      {isPastHero ? (
        <View
          style={[
            styles.statusBar,
            { backgroundColor: colors.nativeGround, height: insets.top },
          ]}
        >
          <StatusBar style="auto" />
        </View>
      ) : null}
    </View>
  );
};
