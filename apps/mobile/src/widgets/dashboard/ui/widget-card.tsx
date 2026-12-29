import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { Button, Card, LinkAction, Skeleton, Text } from "@/shared/ui";
import type { HeaderAction } from "@/shared/ui";

import { useIsLargeText } from "../model/use-is-large-text";
import type { WidgetQuery } from "../model/widget-query";

const styles = StyleSheet.create({
  cardHeader: { marginBottom: 8 },
  error: { alignItems: "flex-start", gap: 10, paddingVertical: 4 },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  headline: { marginBottom: 12 },
  largeNote: { gap: 12, paddingBottom: 12 },
  note: { paddingTop: 8 },
  section: { gap: 8 },
  sectionHeader: { paddingHorizontal: 16 },
  stackedHeader: {
    alignItems: "flex-start",
    flexDirection: "column",
    gap: 2,
  },
  title: { flexShrink: 1 },
});

const WidgetHeader = ({
  title,
  trailing,
}: {
  title: string;
  trailing?: ReactNode;
}) => {
  const isStacked = useIsLargeText();

  return (
    <View style={[styles.header, isStacked && styles.stackedHeader]}>
      <View style={styles.title}>
        <Text accessibilityRole="header" size="headline" weight="semibold">
          {title}
        </Text>
      </View>
      {trailing}
    </View>
  );
};

export const WidgetCard = ({
  children,
  title,
  trailing,
}: {
  children: ReactNode;
  title: string;
  trailing?: ReactNode;
}) => (
  <Card>
    <View style={styles.cardHeader}>
      <WidgetHeader title={title} trailing={trailing} />
    </View>
    {children}
  </Card>
);

export const WidgetSection = ({
  children,
  title,
  trailing,
}: {
  children: ReactNode;
  title: string;
  trailing?: ReactNode;
}) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <WidgetHeader title={title} trailing={trailing} />
    </View>
    {children}
  </View>
);

export const WidgetHint = ({ children }: { children: string }) => (
  <Text size="footnote" tabular tone="muted">
    {children}
  </Text>
);

export const WidgetHeadline = ({
  note,
  value,
}: {
  note: string;
  value: string;
}) => (
  <View style={styles.headline}>
    <Text
      adjustsFontSizeToFit
      numberOfLines={1}
      size="title"
      tabular
      weight="semibold"
    >
      {value}
    </Text>
    <Text size="small" tabular tone="muted">
      {note}
    </Text>
  </View>
);

export const WidgetNote = ({
  action,
  children,
}: {
  action?: HeaderAction;
  children: string;
}) => {
  const isLargeText = useIsLargeText();

  return (
    <View style={[styles.note, isLargeText && styles.largeNote]}>
      <Text size="small" tone="muted">
        {children}
      </Text>
      {action ? <LinkAction {...action} /> : null}
    </View>
  );
};

const WidgetError = ({
  isRetrying,
  message,
  onRetry,
}: {
  isRetrying: boolean;
  message: string;
  onRetry: () => void;
}) => (
  <View style={styles.error}>
    <Text size="small" tone="muted">
      {message}
    </Text>
    <Button
      label={m.home_retry()}
      loading={isRetrying}
      onPress={onRetry}
      size="compact"
      variant="secondary"
    />
  </View>
);

export const WidgetBody = <T,>({
  children,
  errorMessage,
  loadingHeight,
  loadingLabel,
  query,
}: {
  children: (loaded: T) => ReactNode;
  errorMessage: string;
  loadingHeight: number;
  loadingLabel: string;
  query: WidgetQuery<T>;
}): ReactNode => {
  if (query.data !== undefined) {
    return children(query.data);
  }

  if (query.isError) {
    return (
      <WidgetError
        isRetrying={query.isRetrying}
        message={errorMessage}
        onRetry={query.handleRetry}
      />
    );
  }

  return (
    <View
      accessibilityLabel={loadingLabel}
      accessibilityState={{ busy: true }}
      accessible
    >
      <Skeleton height={loadingHeight} radius={12} />
    </View>
  );
};
