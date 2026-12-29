import { useHeaderHeight } from "expo-router/react-navigation";
import { useRef, useState } from "react";
import type { ComponentRef, ReactNode } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Icon } from "@/shared/ui";

const END_SLACK = 32;
const TOP_GAP = 6;

const styles = StyleSheet.create({
  content: { gap: 20, paddingBottom: 16, paddingHorizontal: 16 },
  latest: {
    alignItems: "center",
    alignSelf: "center",
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    bottom: 8,
    height: 44,
    justifyContent: "center",
    position: "absolute",
    width: 44,
  },
  transcript: { flex: 1 },
});

const isAtEnd = ({
  contentInset,
  contentOffset,
  contentSize,
  layoutMeasurement,
}: NativeScrollEvent): boolean =>
  contentSize.height +
    contentInset.bottom -
    contentOffset.y -
    layoutMeasurement.height <=
  END_SLACK;

export const Transcript = ({
  children,
  turns,
}: {
  children: ReactNode;
  turns: number;
}) => {
  const colors = useColors();
  const headerHeight = useHeaderHeight();
  const topInset = TOP_GAP + (Platform.OS === "ios" ? headerHeight : 0);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [turnsWhenLeft, setTurnsWhenLeft] = useState<number | null>(null);
  const isFollowing = turnsWhenLeft !== turns;

  const followEnd = () => {
    if (isFollowing) {
      scroller.current?.scrollToEnd({ animated: false });
    }
  };

  const handleScrollEnd = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    setTurnsWhenLeft(isAtEnd(nativeEvent) ? null : turns);
  };

  return (
    <View style={styles.transcript}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topInset }]}
        contentInsetAdjustmentBehavior="never"
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={followEnd}
        onLayout={followEnd}
        onMomentumScrollEnd={handleScrollEnd}
        onScrollBeginDrag={() => setTurnsWhenLeft(turns)}
        onScrollEndDrag={handleScrollEnd}
        ref={scroller}
      >
        {children}
      </ScrollView>
      {isFollowing ? null : (
        <Pressable
          accessibilityLabel={m.assistant_scroll_to_latest()}
          accessibilityRole="button"
          onPress={() => {
            setTurnsWhenLeft(null);
            scroller.current?.scrollToEnd({ animated: true });
          }}
          style={[
            styles.latest,
            {
              backgroundColor: colors.nativeGroup,
              borderColor: colors.border,
            },
          ]}
        >
          <Icon color={colors.foreground} name="arrow-down" size={20} />
        </Pressable>
      )}
    </View>
  );
};
