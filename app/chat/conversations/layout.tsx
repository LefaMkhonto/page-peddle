import ItemList from "@/components/chat/item-list/ItemList";
import React from "react";
import { getXataClient } from "@/src/xata";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { Loader2 } from "lucide-react";
import DMConversationItem from "./_components/DMConversationItem";
import NoResults from "@/components/common/NoResults";

type Props = React.PropsWithChildren<{}>;

const getMessageContent = (type: string, content: string) => {
  switch (type) {
    case "text":
      return content;
    default:
      return "non-text";
  }
};

const ConversationLayout = async ({ children }: Props) => {
  const xata = getXataClient();
  const session = await getServerSession(authConfig);

  const dbUser = await xata.db.nextauth_users
    .filter({
      email: session?.user?.email,
    })
    .getFirst();

  const conversationMembers = await xata.db.conversationMembers
    .filter({
      memberId: dbUser?.id,
    })
    .getAll();

  const conversations = await Promise.all(
    conversationMembers?.map(async (membership: any) => {
      const conversation = await xata.db.conversations.read(
        membership.conversationId?.id
      );

      if (!conversation) {
        console.error("conversation could not be found");
      }

      return conversation;
    })
  );

  const conversationWithDetails = await Promise.all(
    conversations?.map(async (conversation: any, index: any) => {
      const allConversationMemberships = await xata.db.conversationMembers
        .filter({
          conversationId: conversation?.id,
        })
        .getAll();

      const otherMembership = allConversationMemberships.filter(
        (membership) => membership?.memberId?.id !== dbUser?.id
      )[0];

      if (!otherMembership || !otherMembership.memberId?.id) {
        console.error("Other membership or member ID not found.");
        return null;
      }

      // Ensure the ID is valid before making the read call
      const otherMember = await xata.db.nextauth_users.read(
        otherMembership.memberId.id
      );

      if (!conversation?.lastMessageId?.id) {
        console.error("No lastMessageId found in the conversation");
        return null; // Handle missing lastMessageId
      }

      const lastMessageId = conversation.lastMessageId.id;

      // Ensure lastMessageId is a string
      if (typeof lastMessageId !== "string") {
        console.error("Invalid lastMessageId");
        return null;
      }

      const message = await xata.db.messages.read(lastMessageId);
      if (!message || message === undefined) {
        console.error("Message could not be found");
        return null; // Handle missing message
      }

      // Ensure lastMessageId is a string
      if (typeof message?.senderId?.id !== "string") {
        console.error("Invalid lastMessageId");
        return null;
      }

      const sender = await xata.db.nextauth_users.read(message?.senderId?.id);
      if (message.type != undefined) {
        const content = getMessageContent(
          message.type,
          message.content as unknown as string
        );
      }

      return {
        ...conversation,
        otherMember: otherMember,
        lastMessageContent: message.content,
        lastMessageSender: sender?.name,
      };
    })
  );

  return (
    <>
      <ItemList title="Conversations">
        {conversations ? (
          conversations.length === 0 ? (
            <p className="w-full h-full flex items-center justify-center">
              No conversation found
            </p>
          ) : (
            conversationWithDetails.map((conversations: any) => {
              return (
                <DMConversationItem
                  key={conversations?.id}
                  id={conversations?.id}
                  username={
                    conversations?.otherMember?.name +
                      " " +
                      conversations?.otherMember?.surname || ""
                  }
                  lastMessageContent={conversations?.lastMessageContent}
                  lastMessageSender={conversations?.lastMessageSender}
                />
              );
            })
          )
        ) : (
          <NoResults page="chat" />
        )}
      </ItemList>

      {children}
    </>
  );
};

export default ConversationLayout;
