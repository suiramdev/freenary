import { firstNameOf } from "@freenary/app-model/person-name";
import { StyleSheet, View } from "react-native";

import { m } from "@/paraglide/messages.js";
import { Hero, OfflineBanner, Text } from "@/shared/ui";

import { useViewer } from "../model/use-viewer";
import { AskBar } from "./ask-bar";
import { FirstSteps } from "./first-steps";
import { NotificationsButton, SettingsButton } from "./home-buttons";
import { HomeScreen } from "./home-screen";

const styles = StyleSheet.create({
  text: { opacity: 0.9 },
  welcome: { gap: 6, paddingBottom: 6, paddingHorizontal: 4, paddingTop: 22 },
});

const WelcomeHero = () => {
  const name = firstNameOf(useViewer());

  return (
    <Hero
      leading={<SettingsButton />}
      tone="budget"
      trailing={<NotificationsButton />}
    >
      <View style={styles.welcome}>
        <Text
          accessibilityRole="header"
          size="title"
          tone="onHero"
          weight="bold"
        >
          {name === ""
            ? m.mobile_home_welcome_unnamed()
            : m.mobile_home_welcome({ name })}
        </Text>
        <Text size="paragraph" style={styles.text} tone="onHero">
          {m.mobile_home_welcome_text()}
        </Text>
      </View>
    </Hero>
  );
};

export const WelcomeHome = ({ loadedAt }: { loadedAt: number }) => (
  <HomeScreen hero={<WelcomeHero />} tone="budget">
    <OfflineBanner loadedAt={loadedAt} />
    <FirstSteps />
    <AskBar />
  </HomeScreen>
);
