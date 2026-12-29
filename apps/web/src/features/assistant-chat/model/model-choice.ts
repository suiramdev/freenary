import type { ReasoningEffort } from "@/entities/assistant-subscription";

import { remember, useRemembered } from "./remembered";

export {
  isBrowserChoice,
  resolveEffort,
  resolveModelChoice,
  SERVER_MODEL,
} from "@freenary/app-model/assistant-model-choice";

const MODEL_KEY = "freenary.assistant.model";

const EFFORT_KEY = "freenary.assistant.effort";

export const useRememberedModel = (): string | null => useRemembered(MODEL_KEY);

export const rememberModel = (modelId: string) => remember(MODEL_KEY, modelId);

export const useRememberedEffort = (): string | null =>
  useRemembered(EFFORT_KEY);

export const rememberEffort = (effort: ReasoningEffort) =>
  remember(EFFORT_KEY, effort);
