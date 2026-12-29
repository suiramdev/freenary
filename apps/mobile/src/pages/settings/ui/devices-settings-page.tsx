import { Stack } from "expo-router";

import { m } from "@/paraglide/messages.js";
import { ListScreen } from "@/shared/ui";

import { ApiKeysSection } from "./api-keys-section";
import { SessionsSection } from "./sessions-section";

export const DevicesSettingsPage = () => (
  <>
    <Stack.Screen options={{ title: m.settings_tab_devices() }} />
    <ListScreen>
      <SessionsSection />
      <ApiKeysSection />
    </ListScreen>
  </>
);
