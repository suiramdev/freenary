import { fn } from "storybook/test";

import preview from "#.storybook/preview";
import { DeleteChatDialog } from "@/pages/assistant/ui/delete-chat-dialog";

const meta = preview.meta({
  args: {
    isDeleting: false,
    onConfirm: fn(),
    onOpenChange: fn(),
    open: true,
  },
  component: DeleteChatDialog,
  title: "App/Pages/Assistant/Delete chat dialog",
});

export const Open = meta.story({});

export const Deleting = meta.story({ args: { isDeleting: true } });
