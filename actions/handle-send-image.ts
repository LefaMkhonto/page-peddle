"use server";

import { imageMessageSchema } from "@/validation/chatInput";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";

import { messages, conversations } from "@/src/drizzle/db/schema";
import { createClient } from "@supabase/supabase-js";

// --------------------
// Database Clients
// --------------------

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle({ client });

// Supabase Storage client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!
);

// --------------------
// Helper Functions
// --------------------
function decodeBase64Image(base64: string) {
  const match = base64.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);

  if (!match) {
    throw new Error("Invalid base64 image format");
  }

  const mimeType = match[1];
  const data = match[2];

  const buffer = Buffer.from(data, "base64");
  const extension = mimeType.split("/")[1];

  return { buffer, mimeType, extension };
}

export const submitImage = async (
  senderId: string | undefined,
  conversationId: string,
  recieverEmail: string,
  recieverFirstName: string,
  senderFirstName: string,
  picture: string // base64
) => {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

  try {
    if (!senderId) {
      throw new Error("Sender ID is required");
    }

    // --------------------
    // Upload image to Supabase Storage
    // --------------------

    let image;

    try {
      image = decodeBase64Image(picture);
    } catch (e) {
      console.error("Image decode error:", e);
      return { error: "Invalid image data" };
    }

    const filePath = `public/pictures/messages/${conversationId}/${crypto.randomUUID()}.${image.extension}`;

    const { error: uploadError } = await supabase.storage
      .from("pictures")
      .upload(filePath, image.buffer, {
        contentType: image.mimeType,
        upsert: false,
      });

    if (uploadError) {
      console.error("Image upload failed:", uploadError);
      return { error: "Failed to upload image" };
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("pictures").getPublicUrl(filePath);

    const imageUrl = publicUrl;

    // --------------------
    // Create message
    // --------------------

    const createdMessage = await db
      .insert(messages)
      .values({
        senderId,
        conversationId,
        type: "image",
        content: null,
        imageUrl,
      })
      .returning()
      .execute();

    const messageId = (createdMessage?.[0] ?? createdMessage[0])?.id ?? null;

    if (!messageId) {
      throw new Error("Failed to create message record");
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
    console.error("Error sending image message:", error);
    return { error: "Error sending image message" };
  }
};
