import { createStore } from "./store";

export interface Toast {
  readonly action?: { readonly label: string; readonly onPress: () => void };
  readonly id: number;
  readonly text: string;
  readonly tone: "error" | "info" | "success";
}

export const toastStore = createStore<Toast | null>(null);

const lastId = { current: 0 };

export const showToast = (toast: Omit<Toast, "id">): void => {
  lastId.current += 1;
  toastStore.set({ ...toast, id: lastId.current });
};

export const dismissToast = (): void => {
  toastStore.set(null);
};
