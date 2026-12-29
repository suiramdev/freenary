import { AGGREGATION_MODES } from "@freenary/domain/aggregation";
import { isAssistantChatToolName } from "@freenary/domain/assistant-tool-names";
import type { AssistantChatToolName } from "@freenary/domain/assistant-tool-names";
import {
  CATEGORY_GROUPS,
  SPENDING_CATEGORIES,
} from "@freenary/domain/taxonomy";
import { z } from "zod";

import { TOOL_PART_TYPE_PREFIX } from "./assistant-execution";

export const toolInputSchema = z.looseObject({
  aggregation: z.enum(AGGREGATION_MODES).optional(),
  categories: z.array(z.enum(SPENDING_CATEGORIES)).optional(),
  direction: z.enum(["incoming", "outgoing"]).optional(),
  from: z.string().optional(),
  groups: z.array(z.enum(CATEGORY_GROUPS)).optional(),
  limit: z.number().optional(),
  search: z.string().optional(),
  sort: z.enum(["date", "amount"]).optional(),
  to: z.string().optional(),
});

export type ToolInput = z.infer<typeof toolInputSchema>;

export const toolOutputSchema = z.looseObject({
  accounts: z.array(z.unknown()).optional(),
  categories: z.array(z.unknown()).optional(),
  expenses: z.array(z.unknown()).optional(),
  periods: z.array(z.unknown()).optional(),
  transactions: z.array(z.unknown()).optional(),
});

export type ToolOutput = z.infer<typeof toolOutputSchema>;

export const assistantToolNameOf = (
  partType: string
): AssistantChatToolName | null => {
  const name = partType.startsWith(TOOL_PART_TYPE_PREFIX)
    ? partType.slice(TOOL_PART_TYPE_PREFIX.length)
    : partType;

  return isAssistantChatToolName(name) ? name : null;
};
