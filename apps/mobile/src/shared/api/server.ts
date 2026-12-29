import { preferences } from "../lib/preferences";
import { createStore } from "../lib/store";

const SERVER_URL_KEY = "server-url";

const serverUrl = createStore<string | null>(preferences.read(SERVER_URL_KEY));

export const server = {
  forget: (): void => {
    preferences.remove(SERVER_URL_KEY);
    serverUrl.set(null);
  },
  require: (): string => {
    const url = serverUrl.get();

    if (url === null) {
      throw new Error("No server is connected");
    }

    return url;
  },
  save: (url: string): void => {
    preferences.write(SERVER_URL_KEY, url);
    serverUrl.set(url);
  },
  subscribe: serverUrl.subscribe,
  url: serverUrl.get,
};
