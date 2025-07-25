"use server";

import * as z from "zod";
import { uploadBookSchema } from "@/validation/uploadBooks";
import { getStatus, getBook } from "@/data/book";
import { getXataClient } from "@/src/xata";
import { useState } from "react";
import { XataFile } from "@xata.io/client";
import { textMessageSchema } from "@/validation/chatInput";
const xata = getXataClient();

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

  const { Content } = validatedFields.data;

  try {
    const message = await xata.db.messages.create({
      senderId: senderId,
      conversationId: conversationId,
      type: "text",
      content: [Content],
    });

    await xata.db.conversations.update(conversationId, {
      lastMessageId: message.id,
    });

    console.log(`https://pagepeddle.co.za/api/emails/chatEmail`);
    const sendEmail = await fetch(
      `https://pagepeddle.co.za/api/emails/chatEmail`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: recieverEmail,
          firstName: recieverFirstName,
          senderFirstName: senderFirstName,
          message: values.Content,
          type: "text",
        }),
      }
    );

    // ✅ Safely parse JSON only if response has body
    let messageData: any = {};
    try {
      messageData = await sendEmail.json();
    } catch (err) {
      console.error("Failed to parse JSON from email API response", err);
      return { error: "Invalid response from email API" };
    }

    if (!messageData.success) throw new Error(messageData.error);

    return { success: true };
  } catch (error) {
    console.error("error sending message", error);
    return { error: "Error sending message" };
  }
};
