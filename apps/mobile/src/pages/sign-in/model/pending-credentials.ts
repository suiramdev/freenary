import { useSyncExternalStore } from "react";

import { createStore } from "@/shared/lib/store";

export interface Credentials {
  readonly email: string;
  readonly password: string;
}

const NOTHING: Credentials = { email: "", password: "" };

export const pendingCredentials = createStore(NOTHING);

export const forgetCredentials = (): void => {
  pendingCredentials.set(NOTHING);
};

export const useSubmittedEmail = (): string =>
  useSyncExternalStore(pendingCredentials.subscribe, pendingCredentials.get)
    .email;
