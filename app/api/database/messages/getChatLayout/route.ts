import { NextResponse } from "next/server";
import {
  conversationMembers,
  conversations,
  messages,
  users,
} from "@/src/drizzle/db/schema";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

// Helper function for message content
const getMessageContent = (type: string | null, content: string | null) => {
  switch (type) {
    case "text":
      return content;
    default:
      return "non-text";
  }
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get("memberId");

    if (!memberId) {
      return NextResponse.json(
        { success: false, error: "memberId is required" },
        { status: 400 }
      );
    }

    // --------------------
    // 1. Get all memberships for the member
    // --------------------
    const memberships = await db
      .select()
      .from(conversationMembers)
      .where(eq(conversationMembers.memberId, memberId));

    const conversationsWithDetails = [];

    // --------------------
    // 2. Loop through memberships sequentially
    // --------------------
    for (const membership of memberships) {
      const conversationId = membership.conversationId;
      if (!conversationId) continue;

      // Fetch conversation
      const conversation = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, conversationId))
        .limit(1)
        .then((res) => res[0]);

      if (!conversation) continue;

      // Get all members of the conversation
      const allMemberships = await db
        .select()
        .from(conversationMembers)
        .where(eq(conversationMembers.conversationId, conversationId));

      // Find the other member
      const otherMembership = allMemberships.find(
        (m) => m.memberId !== memberId && m.memberId !== null
      );
      let otherMember = null;
      if (otherMembership?.memberId) {
        // Fetch the other member's user details only if not null
        otherMember = await db
          .select()
          .from(users)
          .where(eq(users.id, otherMembership.memberId))
          .limit(1)
          .then((res) => res[0]);
      }

      // Fetch last message
      let lastMessageContent = null;
      let lastMessageSender = null;

      if (conversation.lastMessageId) {
        const lastMessage = await db
          .select()
          .from(messages)
          .where(eq(messages.id, conversation.lastMessageId))
          .limit(1)
          .then((res) => res[0]);

        if (lastMessage) {
          lastMessageContent = getMessageContent(
            lastMessage.type,
            lastMessage.content
          );

          if (lastMessage.senderId) {
            const sender = await db
              .select()
              .from(users)
              .where(eq(users.id, lastMessage.senderId))
              .limit(1)
              .then((res) => res[0]);
            lastMessageSender = sender?.name || null;
          }
        }
      }

      conversationsWithDetails.push({
        ...conversation,
        otherMember,
        lastMessageContent,
        lastMessageSender,
      });
    }

    return NextResponse.json({
      success: true,
      data: conversationsWithDetails,
    });
  } catch (error: any) {
    console.error("Error fetching conversations:", error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
