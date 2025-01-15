import React from "react";
import { getXataClient } from "@/src/xata";

import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import Message from "./Message";

type Props = {
  conversationID: string;
};

const Body = async ({ conversationID }: Props) => {
  const xata = getXataClient();
  const session = await getServerSession(authConfig);

  if (!session?.user?.email) {
    console.error("No session found");
    return null; // Handle unauthenticated users
  }

  const dbUser = await xata.db.nextauth_users
    .filter({
      email: session.user.email,
    })
    .getFirst();

  const conversation = await xata.db.conversations.read(conversationID);

  if (!conversation) {
    console.error("Conversation could not be found");
    return null;
  }

  const messages = await xata.db.messages
    .filter({
      conversationId: conversation?.id,
    })
    .getAll();

  // Resolve messagesWithUsers
  const resolvedMessagesWithUsers = await Promise.all(
    messages
      .map(async (message: any) => {
        const messageSender = await xata.db.nextauth_users.read(
          message?.senderId.id
        );
        if (!messageSender) {
          console.error("Could not find sender of message");
        }

        return {
          message,
          messageSender: messageSender,
          isCurrentUser: messageSender?.id === dbUser?.id,
        };
      })
      .reverse()
  );

  return (
    <div className="flex-1 w-full flex overflow-y-scroll flex-col-reverse gap-2 p-3 no-scrollbar">
      {resolvedMessagesWithUsers.map(
        ({ message, messageSender, isCurrentUser }, index) => {
          const lastByUser =
            index > 0 &&
            resolvedMessagesWithUsers[index - 1]?.message.senderId.id ===
              resolvedMessagesWithUsers[index].message.senderId.id;
          return (
            <Message
              key={message.id} // Ensure a unique key
              fromCurrentUser={isCurrentUser}
              lastByUser={lastByUser}
              content={message.content}
              createdAt={message.xata.createdAt}
              type={message.type}
              url={message.image?.url}
            />
          );
        }
      )}
    </div>
  );
};

export default Body;
