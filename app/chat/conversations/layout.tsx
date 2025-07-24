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
const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
const ConversationLayout = async ({ children }: Props) => {
  const session = await getServerSession(authConfig);
  const userRes = await fetch(
    `${baseUrl}/api/database/user/getUserByEmail?email=${session?.user?.email}`
  );
  const userData = await userRes.json();
  if (userData.success != true) {
    console.error("Error:", userData.error);
  }
  const dbUser = userData.data;

  const chatLayoutRes = await fetch(
    `${baseUrl}/api/database/messages/getChatLayout?memberId=${dbUser?.id}`
  );
  const chatLayoutData = await chatLayoutRes.json();
  if (chatLayoutData.success != true) {
    console.error("Error:", chatLayoutData.error);
    return null;
  }
  const chatLayout = chatLayoutData.data;

  const conversations = chatLayout?.conversations || [];
  const conversationWithDetails = chatLayout?.conversationWithDetails || [];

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
