export type AssistantToolName = keyof typeof ASSISTANT_TOOL_NAMES;

const ASSISTANT_TOOL_NAMES = {
  get_accounts_overview: true,
  get_budget_vs_actual: true,
  get_cash_flow: true,
  get_fixed_vs_variable: true,
  get_recurring_expenses: true,
  get_spending_by_group: true,
  save_dashboard: true,
  search_transactions: true,
} as const;

export const isAssistantToolName = (
  value: string
): value is AssistantToolName => Object.hasOwn(ASSISTANT_TOOL_NAMES, value);

export const CODEMODE_TOOL_NAME = "run_script";

export type AssistantChatToolName =
  | AssistantToolName
  | typeof CODEMODE_TOOL_NAME;

export const isAssistantChatToolName = (
  value: string
): value is AssistantChatToolName =>
  value === CODEMODE_TOOL_NAME || isAssistantToolName(value);
