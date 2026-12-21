export const BACKGROUND_SYNC_MINUTES = {
  ENABLE_BANKING_BACKGROUND_SYNC_MINUTES: { default: 480, minimum: 360 },
  POWENS_BACKGROUND_SYNC_MINUTES: { default: 60, minimum: 15 },
} as const;

export type BackgroundSyncSettingKey = keyof typeof BACKGROUND_SYNC_MINUTES;

export const MAX_BACKGROUND_SYNC_MINUTES = 10_080;

export const isBackgroundSyncMinutes = (
  key: BackgroundSyncSettingKey,
  minutes: number
): boolean =>
  Number.isInteger(minutes) &&
  minutes <= MAX_BACKGROUND_SYNC_MINUTES &&
  (minutes === 0 || minutes >= BACKGROUND_SYNC_MINUTES[key].minimum);
