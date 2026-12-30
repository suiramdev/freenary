import { Button } from "@freenary/ui/components/button";
import {
  DropdownContent,
  DropdownMenu,
  DropdownTrigger,
} from "@freenary/ui/components/dropdown";
import { MenuItem } from "@freenary/ui/components/menu-item";
import { MoreHorizontalIcon, TrashIcon } from "kubai-icons-react/line";
import { useRef } from "react";

import { m } from "@/paraglide/messages.js";

interface ChatRowMenuProps {
  onDelete: (trigger: HTMLElement | null) => void;
  title: string;
}

const DELETE_ROW = 0;

export const ChatRowMenu = ({ onDelete, title }: ChatRowMenuProps) => {
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <DropdownMenu>
      <DropdownTrigger
        aria-label={m.ask_chat_actions({ title })}
        ref={triggerRef}
        render={
          <Button
            className="shrink-0 pointer-coarse:size-9"
            size="icon-compact"
            type="button"
            variant="ghost"
          />
        }
      >
        <MoreHorizontalIcon />
      </DropdownTrigger>
      <DropdownContent align="end" className="w-40 min-w-0">
        <MenuItem
          icon={TrashIcon}
          index={DELETE_ROW}
          label={m.ask_delete()}
          onSelect={() => onDelete(triggerRef.current)}
        />
      </DropdownContent>
    </DropdownMenu>
  );
};
