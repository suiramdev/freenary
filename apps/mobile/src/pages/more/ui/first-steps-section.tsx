import type { Href } from "expo-router";
import { useRouter } from "expo-router";

import { m } from "@/paraglide/messages.js";
import { useColors } from "@/shared/theme";
import type { Colors } from "@/shared/theme";
import { ListRow, ListSection } from "@/shared/ui";
import type { IconName } from "@/shared/ui";

import { useFirstSteps } from "../model/use-first-steps";
import type { FirstStep } from "../model/use-first-steps";

const STEPS = {
  bank: {
    color: "blue",
    href: "/connect-bank",
    icon: "link",
    label: m.first_steps_connect_bank,
  },
  budget: {
    color: "green",
    href: "/budget/edit",
    icon: "wallet",
    label: m.first_steps_budgeting_profile,
  },
  protection: {
    color: "purple",
    href: "/settings/account",
    icon: "shield-check",
    label: m.first_steps_protect_account,
  },
} as const satisfies Record<
  FirstStep,
  {
    color: keyof Colors["category"];
    href: Href;
    icon: IconName;
    label: () => string;
  }
>;

export const FirstStepsSection = () => {
  const router = useRouter();
  const { category } = useColors();
  const steps = useFirstSteps();

  if (steps === null || steps.remaining.length === 0) {
    return null;
  }

  return (
    <ListSection
      hasIcons
      title={m.mobile_home_first_steps({
        done: steps.doneCount,
        total: steps.total,
      })}
    >
      {steps.remaining.map((step) => (
        <ListRow
          accessory="chevron-right"
          icon={STEPS[step].icon}
          iconColor={category[STEPS[step].color]}
          key={step}
          label={STEPS[step].label()}
          onPress={() => router.push(STEPS[step].href)}
        />
      ))}
    </ListSection>
  );
};
