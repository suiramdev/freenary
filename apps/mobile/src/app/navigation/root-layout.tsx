import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";

import { useSessionPhase } from "@/entities/session";
import { m } from "@/paraglide/messages.js";
import { followAppFocus, offlineCopyOptions, queryClient } from "@/shared/api";
import { useLocale } from "@/shared/i18n";
import { useColors, useScheme } from "@/shared/theme";
import {
  SHEET,
  TALL_SHEET,
  TITLED_SHEET,
  ToastView,
  useStackOptions,
} from "@/shared/ui";

void SplashScreen.preventAutoHideAsync();

const UNTITLED = { title: "" } as const;

const HEADERLESS_SHEET = { ...TALL_SHEET, headerShown: false } as const;

const ROOT = { flex: 1 } as const;

const PERSISTENCE = offlineCopyOptions();

const Screens = () => {
  const phase = useSessionPhase();
  const stackOptions = useStackOptions();
  const isLoading = phase === "loading";

  useEffect(() => {
    if (!isLoading) {
      SplashScreen.hide();
    }
  }, [isLoading]);

  if (isLoading) {
    return null;
  }

  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Protected guard={phase === "connect"}>
        <Stack.Screen name="connect" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={phase === "unreachable"}>
        <Stack.Screen name="unreachable" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={phase === "signed-out"}>
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        <Stack.Screen name="two-factor" options={UNTITLED} />
        <Stack.Screen name="register" options={UNTITLED} />
        <Stack.Screen name="confirm-email" options={UNTITLED} />
        <Stack.Screen name="forgot-password" options={UNTITLED} />
        <Stack.Screen name="reset-password" options={UNTITLED} />
      </Stack.Protected>
      <Stack.Protected guard={phase === "onboarding"}>
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={phase === "ready"}>
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false, title: m.nav_home() }}
        />
        <Stack.Screen name="search" options={HEADERLESS_SHEET} />
        <Stack.Screen name="notifications" options={TALL_SHEET} />
        <Stack.Screen name="to-check" />
        <Stack.Screen name="chats" options={TALL_SHEET} />
        <Stack.Screen name="chat-model" options={TITLED_SHEET} />
        <Stack.Screen name="conversation/[id]" />
        <Stack.Screen name="conversation/trace" options={TITLED_SHEET} />
        <Stack.Screen name="dashboards" options={SHEET} />
        <Stack.Screen name="dashboard/[id]" />
        <Stack.Screen name="transaction-filters" options={TALL_SHEET} />
        <Stack.Screen name="transaction/[id]" options={SHEET} />
        <Stack.Screen name="transaction-category" options={TALL_SHEET} />
        <Stack.Screen name="account/[id]/index" />
        <Stack.Screen name="account/[id]/settings" />
        <Stack.Screen
          name="account/[id]/new-transaction"
          options={TALL_SHEET}
        />
        <Stack.Screen name="connect-bank" options={TALL_SHEET} />
        <Stack.Screen name="bank-callback/[provider]" options={TALL_SHEET} />
        <Stack.Screen name="new-asset" options={TALL_SHEET} />
        <Stack.Screen name="budget/index" />
        <Stack.Screen name="budget/[category]" />
        <Stack.Screen name="budget/edit" options={TALL_SHEET} />
        <Stack.Screen name="recurring" />
        <Stack.Screen name="goals/index" />
        <Stack.Screen name="goals/new" options={TALL_SHEET} />
        <Stack.Screen name="goals/[id]" options={TALL_SHEET} />
        <Stack.Screen name="settings/index" />
        <Stack.Screen name="settings/account" />
        <Stack.Screen name="settings/two-factor" options={TALL_SHEET} />
        <Stack.Screen name="settings/devices" />
        <Stack.Screen name="settings/new-api-key" options={TALL_SHEET} />
        <Stack.Screen name="settings/preferences" />
        <Stack.Screen name="settings/banks" />
        <Stack.Screen name="settings/budget" />
        <Stack.Screen name="settings/assistant" />
        <Stack.Screen name="settings/subscription" options={TALL_SHEET} />
        <Stack.Screen name="settings/data" />
        <Stack.Screen name="settings/server" />
      </Stack.Protected>
    </Stack>
  );
};

export const RootLayout = () => {
  const scheme = useScheme();
  const colors = useColors();
  const locale = useLocale();
  const base = scheme === "dark" ? DarkTheme : DefaultTheme;

  useEffect(() => followAppFocus(), []);

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.nativeGround);
  }, [colors.nativeGround]);

  return (
    <GestureHandlerRootView style={ROOT}>
      <KeyboardProvider>
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={PERSISTENCE}
        >
          <ThemeProvider
            value={{
              ...base,
              colors: {
                ...base.colors,
                background: colors.nativeGround,
                primary: colors.nativeTint,
                text: colors.foreground,
              },
            }}
          >
            <StatusBar style="auto" />
            <Screens key={locale} />
            <ToastView />
          </ThemeProvider>
        </PersistQueryClientProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
};
