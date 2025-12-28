"use server";

import * as z from "zod";
import { textMessageSchema } from "@/validation/chatInput";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";

import { messages, conversations } from "@/src/drizzle/db/schema";

// --------------------
// Database Clients
// --------------------

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle({ client });

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://pagepeddle.co.za";

export const submitText = async (
  values: z.infer<typeof textMessageSchema>,
  senderId: string | undefined,
  conversationId: string,
  recieverEmail: string,
  recieverFirstName: string,
  senderFirstName: string
) => {
  const validatedFields = textMessageSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  if (!senderId) {
    return { error: "Sender not authenticated" };
  }

  const { Content } = validatedFields.data;

  try {
    // --------------------
    // Create message
    // --------------------

    const createdMessage = await db
      .insert(messages)
      .values({
        senderId,
        conversationId,
        type: "text",
        content: Content,
        imageUrl: null,
      })
      .returning()
      .execute();

    const messageId = (createdMessage?.[0] ?? createdMessage[0])?.id ?? null;

    if (!messageId) {
      throw new Error("Failed to create message");
    }

    // --------------------
    // Update conversation
    // --------------------

    await db
      .update(conversations)
      .set({ lastMessageId: messageId })
      .where(eq(conversations.id, conversationId))
      .execute();

    // --------------------
    // Send notification email
    // --------------------

    const sendEmail = await fetch(
      `https://pagepeddle.co.za/api/emails/chatEmail`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: recieverEmail,
          firstName: recieverFirstName,
          senderFirstName: senderFirstName,
          message: Content,
          type: "text",
        }),
      }
    );

    // Safely parse JSON only if response has body
    let messageData: any = {};
    try {
      messageData = await sendEmail.json();
    } catch (err) {
      console.error("Failed to parse JSON from email API response", err);
      return { error: "Invalid response from email API" };
    }

    if (!messageData.success) {
      throw new Error(messageData.error);
    }

    return { success: true };
  } catch (error) {
    console.error("Error sending text message:", error);
    return { error: "Error sending message" };
  }
};
