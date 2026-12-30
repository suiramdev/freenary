import { useState } from "react";
import type { ComponentProps } from "react";
import { expect, fn, waitFor, within } from "storybook/test";

import preview from "#.storybook/preview";
import { ChatList } from "@/pages/assistant/ui/chat-list";
import { useNow } from "@/shared/lib/calendar-day";

import { chats, dashboards } from "../fixtures";

type Props = Omit<ComponentProps<typeof ChatList>, "today">;

const TodaysChatList = (props: Props) => (
  <ChatList {...props} today={useNow().toPlainDate()} />
);

const DeletableChatList = ({
  chats: initialChats,
  onDeleteChat,
  ...props
}: Props) => {
  const [listed, setListed] = useState(initialChats);

  return (
    <TodaysChatList
      {...props}
      chats={listed}
      onDeleteChat={(chatId) => {
        onDeleteChat(chatId);
        setListed((current) => current?.filter(({ id }) => id !== chatId));
      }}
    />
  );
};

const meta = preview.meta({
  args: { chats, dashboards, deletingChatId: null, onDeleteChat: fn() },
  component: TodaysChatList,
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
  parameters: { path: "/ask/november" },
  title: "App/Pages/Assistant/Chat list",
});

export const Chats = meta.story({});

export const DashboardsTab = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: /dashboards/iu }));
  },
});

export const Loading = meta.story({
  args: { chats: undefined, dashboards: undefined },
});

export const Empty = meta.story({ args: { chats: [], dashboards: [] } });

export const RowMenu = meta.story({
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      canvas.getByRole("button", { name: /bigger flat/iu })
    );

    await expect(
      await body.findByRole("menuitem", { name: "Delete" })
    ).toBeInTheDocument();
  },
});

export const DeleteConfirmation = meta.story({
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      canvas.getByRole("button", { name: /bigger flat/iu })
    );

    await userEvent.click(
      await body.findByRole("menuitem", { name: "Delete" })
    );

    const dialog = await body.findByRole("alertdialog");

    await expect(dialog).toHaveTextContent(/dashboards made from it stay/iu);
    await expect(args.onDeleteChat).not.toHaveBeenCalled();
  },
});

export const DeleteCancelled = meta.story({
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: /bigger flat/iu });

    await userEvent.click(trigger);
    await userEvent.click(
      await body.findByRole("menuitem", { name: "Delete" })
    );

    const dialog = await body.findByRole("alertdialog");

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Cancel" })
    );

    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await expect(args.onDeleteChat).not.toHaveBeenCalled();
    await expect(
      canvas.getByRole("link", { name: /bigger flat/iu })
    ).toBeInTheDocument();

    await waitFor(() => expect(trigger).toHaveFocus());
  },
});

export const Deleted = meta.story({
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      canvas.getByRole("button", { name: /bigger flat/iu })
    );

    await userEvent.click(
      await body.findByRole("menuitem", { name: "Delete" })
    );

    const dialog = await body.findByRole("alertdialog");

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Delete" })
    );

    await expect(args.onDeleteChat).toHaveBeenCalledWith("rent");
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await expect(
      canvas.queryByRole("link", { name: /bigger flat/iu })
    ).not.toBeInTheDocument();

    await waitFor(() =>
      expect(canvas.getByRole("link", { name: "New chat" })).toHaveFocus()
    );
  },
  render: (args) => <DeletableChatList {...args} />,
});
