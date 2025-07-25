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

  const fetchMessages = useCallback(async () => {
    try {
      // Get current user
      const userRes = await fetch(
        `/api/database/user/getUserByEmail?email=${email}`
      );
      const userData = await userRes.json();
      if (!userData.success) throw new Error(userData.error);
      const dbUser = userData.data;

      // Get conversation
      const conversationRes = await fetch(
        `/api/database/messages/getConversationByConversationId?conversationId=${conversationID}`
      );
      const conversationData = await conversationRes.json();
      if (!conversationData.success) throw new Error(conversationData.error);
      const conversation = conversationData.data;

      // Get messages
      const messagesRes = await fetch(
        `/api/database/messages/getMessagesByConversationId?conversationId=${conversation.id}`
      );
      const messagesData = await messagesRes.json();
      if (!messagesData.success) throw new Error(messagesData.error);
      const messages = messagesData.data;

      // Resolve users
      const resolved = await Promise.all(
        messages.map(async (message: any) => {
          const userRes = await fetch(
            `/api/database/user/getUserById?userId=${message.senderId.id}`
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

      setMessagesWithUsers(resolved.reverse()); // newest at bottom
    } catch (error) {
      console.error("Error loading messages:", error);
    }
  }, [email, conversationID]);

  useEffect(() => {
    fetchMessages(); // Initial fetch
    const interval = setInterval(fetchMessages, 500);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  const formatDate = (dateStr: string) => {
    return format(new Date(dateStr), "eeee, MMMM do yyyy");
  };

  let lastDate = "";

  return (
    <>
      {messagesWithUsers.length === 0 && (
        <div className="flex justify-center items-center h-full">
          <BeatLoader />
        </div>
      )}
      <div className="flex-1 w-full flex overflow-y-scroll flex-col-reverse gap-2 p-3 no-scrollbar">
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
            const currentDate = formatDate(message.xata.createdAt);
            const showDateSeparator = currentDate !== lastDate;
            const lastByUser =
              index > 0 &&
              messagesWithUsers[index - 1]?.message.senderId.id ===
                message.senderId.id;

            const messageBlock = (
              <Message
                key={message.id}
                fromCurrentUser={isCurrentUser}
                lastByUser={lastByUser}
                content={message.content}
                createdAt={message.xata.createdAt}
                type={message.type}
                url={message.image?.url}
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
