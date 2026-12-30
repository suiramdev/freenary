import { Button } from "@freenary/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@freenary/ui/components/dialog";
import type { ComponentProps } from "react";

import { m } from "@/paraglide/messages.js";

interface DeleteChatDialogProps {
  finalFocus?: ComponentProps<typeof DialogContent>["finalFocus"];
  isDeleting: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

export const DeleteChatDialog = ({
  finalFocus,
  isDeleting,
  onConfirm,
  onOpenChange,
  open,
}: DeleteChatDialogProps) => (
  <Dialog alert onOpenChange={onOpenChange} open={open}>
    <DialogContent finalFocus={finalFocus}>
      <DialogHeader>
        <DialogTitle>{m.ask_delete_title()}</DialogTitle>
        <DialogDescription>{m.ask_delete_text()}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose render={<Button variant="tertiary" />}>
          {m.ask_delete_cancel()}
        </DialogClose>
        <Button loading={isDeleting} onClick={onConfirm} variant="destructive">
          {m.ask_delete()}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
