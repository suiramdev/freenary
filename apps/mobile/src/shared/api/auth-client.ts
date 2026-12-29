import { apiKeyClient } from "@better-auth/api-key/client";
import { expoClient, storageAdapter } from "@better-auth/expo/client";
import { MOBILE_APP_SCHEME } from "@freenary/domain/mobile-app";
import {
  emailOTPClient,
  inferAdditionalFields,
  twoFactorClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { nativeApplicationVersion } from "expo-application";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { server } from "./server";
import { NOT_STORED } from "./server-fetch";

const STORAGE_PREFIX = "freenary";
const COOKIE_KEY = `${STORAGE_PREFIX}_cookie`;
const SESSION_DATA_KEY = `${STORAGE_PREFIX}_session_data`;
const EMPTY = "{}";
const SESSION_COOKIE = "session_token";

const DEVICE = Platform.OS === "ios" ? "iPhone" : "Android";
const USER_AGENT = `Freenary/${nativeApplicationVersion} (${DEVICE})`;

const DEVICE_ONLY = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

const sessionStorage = {
  getItem: (key: string) => SecureStore.getItem(key, DEVICE_ONLY),
  getItemAsync: (key: string) => SecureStore.getItemAsync(key, DEVICE_ONLY),
  setItem: (key: string, value: string) => {
    SecureStore.setItem(key, value, DEVICE_ONLY);
  },
  setItemAsync: (key: string, value: string) =>
    SecureStore.setItemAsync(key, value, DEVICE_ONLY),
};

const storedSession = storageAdapter(sessionStorage);

const createClientFor = (baseURL: string) =>
  createAuthClient({
    baseURL: `${baseURL}/api/auth`,
    fetchOptions: { headers: { ...NOT_STORED, "user-agent": USER_AGENT } },
    plugins: [
      expoClient({
        disableCache: true,
        scheme: MOBILE_APP_SCHEME,
        storage: sessionStorage,
        storagePrefix: STORAGE_PREFIX,
      }),
      emailOTPClient(),
      twoFactorClient(),
      apiKeyClient(),
      inferAdditionalFields({
        user: {
          lastName: { required: false, type: "string" },
          taxCountries: { input: false, required: false, type: "string[]" },
        },
      }),
    ],
  });

export type AuthClient = ReturnType<typeof createClientFor>;

const clients = new Map<string, AuthClient>();

export const authClient = (): AuthClient => {
  const url = server.require();
  const known = clients.get(url);

  if (known) {
    return known;
  }

  const created = createClientFor(url);
  clients.set(url, created);

  return created;
};

export const sessionCookie = (): Promise<string> => authClient().getCookie();

export const hasSession = async (): Promise<boolean> => {
  if (server.url() === null) {
    return false;
  }

  const cookie = await sessionCookie();

  return cookie.includes(SESSION_COOKIE);
};

export const forgetSessionCookie = async (): Promise<void> => {
  await storedSession.setItemAsync(COOKIE_KEY, EMPTY);
  await storedSession.setItemAsync(SESSION_DATA_KEY, EMPTY);
};
