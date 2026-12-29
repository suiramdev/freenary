import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

import { m } from "@/paraglide/messages.js";
import { orpc } from "@/shared/api";

import {
  conversationQueryOptions,
  conversationsQueryOptions,
} from "../api/conversation-queries";

export const useDeleteChat = () => {
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    ...orpc.assistant.deleteConversation.mutationOptions(),
    onSuccess: (_deleted, { conversationId }) => {
      queryClient.setQueryData(
        conversationsQueryOptions().queryKey,
        (listed) =>
          listed && {
            conversations: listed.conversations.filter(
              ({ id }) => id !== conversationId
            ),
          }
      );

      queryClient.removeQueries({
        queryKey: conversationQueryOptions(conversationId).queryKey,
      });

      void queryClient.invalidateQueries({
        queryKey: orpc.assistant.listConversations.key(),
      });

      void queryClient.invalidateQueries({ queryKey: orpc.dashboards.key() });
    },
  });

  return (conversationId: string, onCancel: () => void) =>
    Alert.alert(m.mobile_ask_delete_title(), m.mobile_ask_delete_text(), [
      {
        onPress: onCancel,
        style: "cancel",
        text: m.mobile_ask_delete_cancel(),
      },
      {
        onPress: () => mutate({ conversationId }),
        style: "destructive",
        text: m.mobile_ask_delete(),
      },
    ]);
};
