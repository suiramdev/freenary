import { Stack } from "expo-router";

import { useStackOptions } from "@/shared/ui";

export const TabStack = () => <Stack screenOptions={useStackOptions()} />;
