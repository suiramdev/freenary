import {
  BrowserNotificationsBlocked,
  BrowserNotificationSwitch,
  IncomeNotificationSwitch,
  PaymentNotificationSwitch,
} from "@/features/notifications";

import { NotificationsPaneView } from "./notifications-pane-view";

export const NotificationsPane = () => (
  <NotificationsPaneView
    browserBlocked={<BrowserNotificationsBlocked />}
    browserSwitch={<BrowserNotificationSwitch />}
    incomeSwitch={<IncomeNotificationSwitch />}
    paymentSwitch={<PaymentNotificationSwitch />}
  />
);
