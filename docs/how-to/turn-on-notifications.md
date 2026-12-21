---
title: Turn on notifications
description: Get told when money arrives or a payment leaves, and see notifications as browser notifications on your computer.
---

This page turns on the notifications that are off until you choose them, and shows them as system notifications of your browser. The settings are per account; the browser notifications are per browser.

## Before you start

- An account on a running Freenary instance, with its onboarding finished.
- For browser notifications, a browser that supports them, with a Freenary tab open: Freenary checks for new notifications every minute while a tab is open, and shows nothing while every tab is closed.

## Steps

1. In Freenary, open **Settings**, then **Preferences**, under **You**.
2. Turn on **Income received**. After each sync, Freenary sends one notification for the money that sync imported into a current account, a card or an account of unknown type, such as **ACME Corp paid you 2 450,00 €** on **Main account**, or **Payments received: 3** with their total. Transfers between your own accounts, excluded transactions and the transactions of an excluded account never count, and each transaction is announced once.
3. Turn on **Payments made**. After each sync, Freenary sends one notification for the new payments out of a current account, a card or an account of unknown type, dated within the last 7 days, such as **You spent 42,50 € at Carrefour** with **157,50 € left in Groceries this month**. The amount left is the budget line of the payment's category for the budget month of the payment, after every payment counted so far; it reads **12,00 € over in Groceries this month** past the line. A payment whose category has no budget line shows what is left on your monthly budget: every outgoing line of your plan, minus every outgoing transaction counted that month. Without a plan, the notification reads **No monthly budget planned yet**. Several payments in one sync make one notification, such as **3 payments, 87,40 €**, with what is left on each of their lines. Transfers between your own accounts, excluded transactions, the transactions of an excluded account and the first sync of a newly connected bank never count. A payment is announced once: when a pending card payment is announced and the bank later books it under another reference, the booked payment is not announced again.
4. To also see notifications outside the tab, turn on **Browser notifications**. The browser asks for permission the first time; select **Allow**.

**Transactions to check** stays on and has no switch.

## Check that it works

Under the **Browser notifications** switch, the line reads **Allowed by the browser**. After the next sync that imports money paid to you, the notification center shows the income notification, and with browser notifications on, your computer shows it too. The same goes for **Payments made** after a sync that imports a new payment. You do not need to start the sync: Freenary syncs each bank in the background, as [Background sync](../explanation/architecture.md#background-sync) describes. Selecting a single payment opens that transaction; selecting a group of payments opens **Transactions**.

## If something goes wrong

- The line reads **Blocked by the browser** and the switch is greyed → the browser refused the permission. Allow notifications for the Freenary address in the site settings of the browser, next to the address bar, then turn the switch on again.
- The line reads **This browser cannot show notifications.** → the browser has no notification support. The notification center in the sidebar still shows every notification.
- A card payment shows up hours or days after you paid → the background sync only sees what your bank, through Powens or Enable Banking, already reports. Many banks report a card payment only once it is booked.
- No browser notification while the tab was closed → expected: browser notifications come from the open tab. The notification is waiting in the notification center.

## Related

- [How transactions get categories](../explanation/categorisation.md), for **Transactions to check**
- [Manage your bank connections](manage-bank-connections.md)
