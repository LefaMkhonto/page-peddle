"use server";

import { getXataClient } from "@/src/xata";
const xata = getXataClient();
const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export const secondHandDiscuss = async (
  conversationID: string | null,
  userID: string | null,
  sellerID: string | null | undefined,
  sellerEmail: string | null | undefined,
  sellerName: string | null | undefined,
  userName: string | null | undefined,
  bookID: string | undefined
) => {
  if (conversationID != null) {
    const existingConversation =
      await xata.db.conversations.read(conversationID);

    if (!existingConversation) {
      const conversationId = await xata.db.conversations.create({});

      await xata.db.friends.create({
        user1: userID,
        user2: sellerID,
        conversationId: conversationId.id,
      });

      await xata.db.conversationMembers.create({
        memberId: userID,
        conversationId: conversationId.id,
      });
      await xata.db.conversationMembers.create({
        memberId: sellerID,
        conversationId: conversationId.id,
      });

      const messages = await xata.db.messages.create({
        type: "text",
        content: [
          "Hey I would like to negotiate the price of your book before I purchase it",
        ],
        image: null,
        senderId: userID,
        conversationId: conversationId.id,
      });

      await xata.db.conversations.update(conversationId.id, {
        lastMessageId: messages.id,
        bookId: bookID,
      });

      await fetch(`https://pagepeddle.co.za/api/emails/chatEmail`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: sellerEmail,
          firstName: sellerName,
          senderFirstName: userName,
          message:
            "Hey I would like to negotiate the price of your book before I purchase it",
          type: "text",
        }),
      });
    } else if (existingConversation) {
      const messages = await xata.db.messages.create({
        type: "text",
        content: [
          "Hey I would like to negotiate the price of your book before I purchase it",
        ], // add title of book here
        image: null,
        senderId: userID,
        conversationId: existingConversation.id,
      });

      await xata.db.conversations.update(existingConversation.id, {
        lastMessageId: messages.id,
        bookId: bookID,
      });

      await fetch(`https://pagepeddle.co.za/api/emails/chatEmail`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: sellerEmail,
          firstName: sellerName,
          senderFirstName: userName,
          message:
            "Hey I would like to negotiate the price of your book before I purchase it",
          type: "text",
        }),
      });
    }
    return {
      success: true,
      description:
        "The seller of the book has been notified on your intention to negotiate the price of the book. You may begin conversing using our chat feature.",
      title: "Negotiation began",
    };
  } else {
    return {
      error: true,
      title: "Error",
      description: "Could not create a conversation for negotiation.",
    };
  }
};
