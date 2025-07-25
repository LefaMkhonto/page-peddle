"use server";

import * as z from "zod";
import { uploadBookSchema } from "@/validation/uploadBooks";
import { getStatus, getBook } from "@/data/book";
import { getXataClient } from "@/src/xata";
import { useState } from "react";
import { XataFile } from "@xata.io/client";
import { imageMessageSchema, textMessageSchema } from "@/validation/chatInput";
const xata = getXataClient();

export const submitImage = async (
  senderId: string | undefined,
  conversationId: string,
  recieverEmail: string,
  recieverFirstName: string,
  senderFirstName: string,
  picture: string
) => {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

  try {
    const message = await xata.db.messages.create({
      senderId: senderId,
      conversationId: conversationId,
      type: "image",
      image: XataFile.fromBase64(picture),
    });

    await xata.db.conversations
      .update(conversationId, {
        lastMessageId: message.id,
      })
      //   .then(() => {
      //     imageForm.reset();
      //     setIsDialogOpen(false);
      //   })
      .catch((error) => {
        console.error(error, "Unexpected error occured");
      });
    await fetch(`https://pagepeddle.co.za/api/emails/chatEmail`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: recieverEmail,
        firstName: recieverFirstName,
        senderFirstName: senderFirstName,
        type: "image",
      }),
    });
    return { success: true };
  } catch (error) {
    console.error("error sending message", error);
    return { error: "Error sending message" };
  }
};
