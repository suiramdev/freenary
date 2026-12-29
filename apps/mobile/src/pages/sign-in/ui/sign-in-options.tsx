import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import { Banner, Button, Skeleton, Text } from "@/shared/ui";

import { useCapabilities } from "../model/use-capabilities";
import type { OauthProvider } from "../model/use-capabilities";

const styles = StyleSheet.create({
  divider: { alignItems: "center", flexDirection: "row", gap: 12 },
  line: { flex: 1, height: StyleSheet.hairlineWidth },
  options: { gap: 10 },
});

const BUTTON_HEIGHT = 50;
const BUTTON_RADIUS = 14;

const NAMED_PROVIDERS = new Map([
  ["apple", m.auth_oauth_apple],
  ["google", m.auth_oauth_google],
]);

const providerLabel = ({ id, name }: OauthProvider): string =>
  NAMED_PROVIDERS.get(id)?.() ??
  (name === null
    ? m.auth_oauth_sso()
    : m.auth_oauth_provider({ provider: name }));

export const SignInOptions = ({
  isDisabled,
  onProvider,
}: {
  isDisabled: boolean;
  onProvider: (provider: string) => void;
}) => {
  const colors = useColors();
  const { data: capabilities, isError, refetch } = useCapabilities();

  if (capabilities === undefined) {
    return isError ? (
      <Banner
        action={{
          label: m.auth_retry(),
          onPress: () => {
            void refetch();
          },
        }}
        title={m.auth_methods_load_error()}
      />
    ) : (
      <Skeleton height={BUTTON_HEIGHT} radius={BUTTON_RADIUS} />
    );
  }

  if (capabilities.oauth.length === 0) {
    return null;
  }

  const line = (
    <View style={[styles.line, { backgroundColor: colors.border }]} />
  );

  return (
    <View style={styles.options}>
      <View style={styles.divider}>
        {line}
        <Text size="footnote" tone="muted">
          {m.auth_divider_or()}
        </Text>
        {line}
      </View>
      {capabilities.oauth.map((provider) => (
        <Button
          disabled={isDisabled}
          key={provider.id}
          label={providerLabel(provider)}
          onPress={() => onProvider(provider.id)}
          variant="tertiary"
        />
      ))}
    </View>
  );
};
