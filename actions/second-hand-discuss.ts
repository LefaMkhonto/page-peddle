"use server";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq } from "drizzle-orm";
import {
  users,
  books,
  conversations,
  conversationMembers,
  friends,
  messages,
} from "@/src/drizzle/db/schema";

const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://pagepeddle.co.za";

export const secondHandDiscuss = async (
  conversationID: string | null,
  userID: string | null,
  sellerID: string | null | undefined,
  sellerEmail: string | null | undefined,
  sellerName: string | null | undefined,
  userName: string | null | undefined,
  bookID: string | undefined
) => {
  if (!userID || !sellerID || !bookID) {
    return {
      error: true,
      title: "Error",
      description: "Missing required user or book information.",
    };
  }

  let conversationToUseId = conversationID;

  // 1️⃣ Check if conversation exists in Supabase
  if (!conversationID) {
    const insertedConversation = await db
      .insert(conversations)
      .values({})
      .returning()
      .execute();

    conversationToUseId = insertedConversation[0].id;

    // Add friendship relation
    await db
      .insert(friends)
      .values({
        user1Id: userID,
        user2Id: sellerID,
        conversationId: conversationToUseId,
      })
      .execute();

    // Add conversation members
    await db
      .insert(conversationMembers)
      .values([
        { memberId: userID, conversationId: conversationToUseId },
        { memberId: sellerID!, conversationId: conversationToUseId },
      ])
      .execute();
  }

  // 2️⃣ Create the initial negotiation message
  const negotiationMessage =
    "Hey I would like to negotiate the price of your book before I purchase it";

  const insertedMessage = await db
    .insert(messages)
    .values({
      type: "text",
      content: negotiationMessage,
      imageUrl: null,
      senderId: userID!,
      conversationId: conversationToUseId!,
    })
    .returning()
    .execute();

  const messageId = insertedMessage[0].id;

  // 3️⃣ Update the conversation with the last message and book ID
  await db
    .update(conversations)
    .set({
      lastMessageId: messageId,
      bookId: bookID,
    })
    .where(eq(conversations.id, conversationToUseId!))
    .execute();

  // 4️⃣ Send email notification to the seller
  if (sellerEmail) {
    await fetch(`${baseUrl}/api/emails/chatEmail`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: sellerEmail,
        firstName: sellerName,
        senderFirstName: userName,
        message: negotiationMessage,
        type: "text",
      }),
    });
  }

  return {
    success: true,
    title: "Negotiation began",
    description:
      "The seller of the book has been notified on your intention to negotiate the price of the book. You may begin conversing using our chat feature.",
  };
};
