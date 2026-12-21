import { fn } from "storybook/test";

import preview from "#.storybook/preview";
import type { NotificationEntry } from "@/features/notifications/model/notification-groups";
import {
  NotificationBundle,
  NotificationItem,
} from "@/features/notifications/ui/notification-item";
import { useNow } from "@/shared/lib/calendar-day";

import {
  groceries,
  olderIncome,
  overBudget,
  paymentWithoutBudget,
  refund,
  salary,
  severalPayments,
  toCheck,
} from "../fixtures";

const Item = ({
  notification,
  onDismiss,
  onOpen,
}: {
  notification: NotificationEntry;
  onDismiss: (notification: NotificationEntry) => void;
  onOpen: (notification: NotificationEntry) => void;
}) => (
  <ul className="w-90">
    <NotificationItem
      notification={notification}
      now={useNow()}
      onDismiss={onDismiss}
      onOpen={onOpen}
    />
  </ul>
);

const Bundle = ({
  notifications,
  onDismiss,
  onOpen,
}: {
  notifications: readonly NotificationEntry[];
  onDismiss: (notification: NotificationEntry) => void;
  onOpen: (notification: NotificationEntry) => void;
}) => (
  <ul className="w-90">
    <NotificationBundle
      notifications={notifications}
      now={useNow()}
      onDismiss={onDismiss}
      onOpen={onOpen}
    />
  </ul>
);

const meta = preview.meta({
  args: { notification: toCheck, onDismiss: fn(), onOpen: fn() },
  component: Item,
  title: "App/Features/Notifications/Notification item",
});

export const TransactionsToCheck = meta.story({});

export const IncomeReceived = meta.story({ args: { notification: salary } });

export const PaymentMade = meta.story({ args: { notification: groceries } });

export const PaymentOverBudget = meta.story({
  args: { notification: overBudget },
});

export const SeveralPaymentsMade = meta.story({
  args: { notification: severalPayments },
});

export const PaymentWithoutBudget = meta.story({
  args: { notification: paymentWithoutBudget },
});

export const Read = meta.story({ args: { notification: refund } });

export const BundledIncome = meta.story({
  render: ({ onDismiss: handleDismiss, onOpen: handleOpen }) => (
    <Bundle
      notifications={[refund, olderIncome]}
      onDismiss={handleDismiss}
      onOpen={handleOpen}
    />
  ),
});
