"use client";

import React, { useEffect, useState, useCallback } from "react";
import Message from "./Message";
import { format } from "date-fns";
import { BeatLoader } from "react-spinners";

type Props = {
  conversationID: string;
  email: string;
};

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

export default function Body({ conversationID, email }: Props) {
  const [messagesWithUsers, setMessagesWithUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMessages = useCallback(async () => {
    try {
      console.log("Fetching messages for conversation:", conversationID);

      // Get current user
      const userRes = await fetch(
        `/api/database/user/getUserByEmail?email=${email}`
      );
      const userData = await userRes.json();
      if (!userData.success) throw new Error(userData.error);
      const dbUser = userData.data;
      console.log("Current user:", dbUser?.id);

      // Get conversation
      const conversationRes = await fetch(
        `/api/database/messages/getConversationByConversationId?conversationId=${conversationID}`
      );
      const conversationData = await conversationRes.json();
      if (!conversationData.success) throw new Error(conversationData.error);
      const conversation = conversationData.data;
      console.log("Conversation found:", conversation?.id);

      // Get messages
      const messagesRes = await fetch(
        `/api/database/messages/getMessagesByConversationId?conversationId=${conversation.id}`
      );
      const messagesData = await messagesRes.json();
      if (!messagesData.success) throw new Error(messagesData.error);
      const messages = messagesData.data;
      console.log("Messages fetched:", messages?.length);

      // Resolve users
      const resolved = await Promise.all(
        messages.map(async (message: any) => {
          console.log(
            "Message senderId:",
            message.senderId,
            "Type:",
            typeof message.senderId
          );
          const userRes = await fetch(
            `/api/database/user/getUserById?userId=${message.senderId}`
          );
          const userData = await userRes.json();
          if (!userData.success) throw new Error(userData.error);
          const sender = userData.data;

          return {
            message,
            messageSender: sender,
            isCurrentUser: sender?.id === dbUser?.id,
          };
        })
      );

      // Sort messages by creation time (oldest first, newest at bottom)
      const sorted = resolved.sort((a, b) => {
        const dateA = new Date(a.message.createdAt).getTime();
        const dateB = new Date(b.message.createdAt).getTime();
        return dateA - dateB;
      });

      setMessagesWithUsers(sorted);
      setIsLoading(false);
      console.log("Messages loaded successfully:", sorted.length);
    } catch (error) {
      console.error("Error loading messages:", error);
      setMessagesWithUsers([]); // Clear messages on error
      setIsLoading(false);
    }
  }, [email, conversationID]);

  useEffect(() => {
    fetchMessages(); // Initial fetch
    // Poll every 2 seconds instead of 500ms to reduce server load
    const interval = setInterval(fetchMessages, 2000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  const formatDate = (dateStr: string) => {
    return format(new Date(dateStr), "eeee, MMMM do yyyy");
  };

  let lastDate = "";

  return (
    <>
      {isLoading && messagesWithUsers.length === 0 && (
        <div className="flex justify-center items-center h-full">
          <BeatLoader />
        </div>
      )}
      <div className="flex-1 w-full flex overflow-y-scroll flex-col gap-2 p-3 no-scrollbar">
        {messagesWithUsers.map(
          (
            {
              message,
              messageSender,
              isCurrentUser,
            }: {
              message: any;
              messageSender: any;
              isCurrentUser: boolean;
            },
            index: number
          ) => {
            const currentDate = formatDate(message.createdAt);
            const showDateSeparator = currentDate !== lastDate;
            const lastByUser =
              index < messagesWithUsers.length - 1 &&
              messagesWithUsers[index + 1]?.message.senderId ===
                message.senderId;

            const messageBlock = (
              <Message
                key={message.id}
                fromCurrentUser={isCurrentUser}
                lastByUser={lastByUser}
                content={message.content}
                createdAt={message.createdAt}
                type={message.type}
                url={message.imageUrl}
              />
            );

            const dateSeparator = (
              <div
                key={`date-${currentDate}-${message.id}`}
                className="text-center my-2 text-sm text-gray-500"
              >
                {currentDate}
              </div>
            );

            if (showDateSeparator) {
              lastDate = currentDate;
              return (
                <React.Fragment key={`group-${message.id}`}>
                  {dateSeparator}
                  {messageBlock}
                </React.Fragment>
              );
            } else {
              return messageBlock;
            }
          }
        )}
      </div>
    </>
  );
}
