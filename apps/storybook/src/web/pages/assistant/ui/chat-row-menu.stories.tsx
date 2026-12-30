import { expect, fn, within } from "storybook/test";

import preview from "#.storybook/preview";
import { ChatRowMenu } from "@/pages/assistant/ui/chat-row-menu";

const meta = preview.meta({
  args: { onDelete: fn(), title: "Can I afford a bigger flat?" },
  component: ChatRowMenu,
  title: "App/Pages/Assistant/Chat row menu",
});

export const Closed = meta.story({});

export const Open = meta.story({
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("button", {
      name: /can i afford a bigger flat\?/iu,
    });

    const menu = within(canvasElement.ownerDocument.body);

    await userEvent.click(trigger);
    await expect(await menu.findByRole("menuitem")).toBeInTheDocument();
    await expect(args.onDelete).not.toHaveBeenCalled();
  },
});

export const DeleteWithKeyboard = meta.story({
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("button");
    const menu = within(canvasElement.ownerDocument.body);

    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await menu.findByRole("menuitem");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(args.onDelete).toHaveBeenCalledWith(trigger);
  },
});
