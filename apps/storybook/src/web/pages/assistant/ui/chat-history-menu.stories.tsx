import { SidebarProvider } from "@freenary/ui/components/sidebar";
import type { ComponentProps } from "react";
import { expect, fn, waitFor, within } from "storybook/test";

import preview from "#.storybook/preview";
import { ChatHistoryMenu } from "@/pages/assistant/ui/chat-history-menu";
import { useNow } from "@/shared/lib/calendar-day";

import { chats, dashboards } from "../fixtures";

type Props = Omit<ComponentProps<typeof ChatHistoryMenu>, "today">;

const TodaysChatHistoryMenu = (props: Props) => (
  <SidebarProvider>
    <ChatHistoryMenu {...props} today={useNow().toPlainDate()} />
  </SidebarProvider>
);

const meta = preview.meta({
  args: { chats, dashboards, deletingChatId: null, onDeleteChat: fn() },
  component: TodaysChatHistoryMenu,
  title: "App/Pages/Assistant/Chat history menu",
});

export const Closed = meta.story({});

export const DeleteChat = meta.story({
  globals: { viewport: { value: "mobile1" } },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(canvas.getByRole("button"));

    const drawer = await body.findByRole("dialog");

    await userEvent.click(
      await within(drawer).findByRole("button", { name: /bigger flat/iu })
    );

    await userEvent.click(
      await body.findByRole("menuitem", { name: "Delete" })
    );

    const dialog = await body.findByRole("alertdialog");

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Cancel" })
    );

    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await expect(drawer).toBeVisible();
    await expect(args.onDeleteChat).not.toHaveBeenCalled();

    await userEvent.click(
      within(drawer).getByRole("button", { name: /bigger flat/iu })
    );

    await userEvent.click(
      await body.findByRole("menuitem", { name: "Delete" })
    );

    const confirmation = await body.findByRole("alertdialog");

    await userEvent.click(
      within(confirmation).getByRole("button", { name: "Delete" })
    );

    await expect(args.onDeleteChat).toHaveBeenCalledWith("rent");
  },
});
