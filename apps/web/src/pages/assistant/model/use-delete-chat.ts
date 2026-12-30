import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";

import {
  conversationQueryOptions,
  conversationsQueryOptions,
} from "@/entities/conversation";
import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";

export const useDeleteChat = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { isPending, mutate, variables } = useMutation(
    orpc.assistant.deleteConversation.mutationOptions({
      onError: () => toast.error(m.ask_delete_error()),
      onSuccess: async (_deleted, { conversationId }) => {
        queryClient.setQueryData(
          conversationsQueryOptions().queryKey,
          (listed) =>
            listed && {
              conversations: listed.conversations.filter(
                ({ id }) => id !== conversationId
              ),
            }
        );

        void queryClient.invalidateQueries({
          queryKey: orpc.assistant.listConversations.key(),
        });

        void queryClient.invalidateQueries({ queryKey: orpc.dashboards.key() });

        const isOpen = router.matchRoute({
          params: { conversationId },
          to: "/ask/$conversationId",
        });

        if (isOpen) {
          await router.navigate({ to: "/ask" });
        }

        queryClient.removeQueries({
          queryKey: conversationQueryOptions(conversationId).queryKey,
        });
      },
    })
  );

  return {
    deleteChat: (conversationId: string) => mutate({ conversationId }),
    deletingChatId: isPending ? variables.conversationId : null,
  };
};
