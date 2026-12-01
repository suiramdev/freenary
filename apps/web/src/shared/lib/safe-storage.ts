import { Option } from "effect";

export interface SafeStorageArea {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

const safeGet = Option.liftThrowable((storage: Storage, key: string) =>
  storage.getItem(key)
);

const safeSet = Option.liftThrowable(
  (storage: Storage, key: string, value: string) => {
    storage.setItem(key, value);
  }
);

const safeRemove = Option.liftThrowable((storage: Storage, key: string) => {
  storage.removeItem(key);
});

export const createSafeStorage = (
  getStorage: () => Storage
): SafeStorageArea => ({
  getItem: (key) =>
    Option.getOrElse(
      Option.flatMap(Option.liftThrowable(getStorage)(), (storage) =>
        safeGet(storage, key)
      ),
      () => null
    ),
  removeItem: (key) => {
    Option.flatMap(Option.liftThrowable(getStorage)(), (storage) =>
      safeRemove(storage, key)
    );
  },
  setItem: (key, value) => {
    Option.flatMap(Option.liftThrowable(getStorage)(), (storage) =>
      safeSet(storage, key, value)
    );
  },
});

export const safeLocalStorage = createSafeStorage(() => localStorage);
export const safeSessionStorage = createSafeStorage(() => sessionStorage);
