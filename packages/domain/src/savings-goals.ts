import { ACCOUNT_TYPE_RULES } from "./account-types";
import { PROVIDER_ACCOUNT_TYPES } from "./provider-account-types";

export const GOAL_ACCOUNT_TYPES = PROVIDER_ACCOUNT_TYPES.filter(
  (type) => !ACCOUNT_TYPE_RULES[type].isDebt
);

export const MAX_SAVINGS_GOALS = 50;

export const MAX_SAVINGS_GOAL_NAME_LENGTH = 80;

export const MAX_SAVINGS_GOAL_ACCOUNTS = 20;
