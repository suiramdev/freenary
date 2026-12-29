import { useQuery } from "@tanstack/react-query";

import { savingsGoalsQueryOptions } from "@/entities/savings-goal";
import { useToday } from "@/widgets/dashboard";

export const useGoals = () => useQuery(savingsGoalsQueryOptions(useToday()));
