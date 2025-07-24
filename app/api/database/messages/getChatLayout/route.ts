import { NextResponse } from "next/server";
import { getXataClient } from "@/src/xata";

const xata = getXataClient();

const getMessageContent = (type: string, content: string) => {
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

    const conversationMembers = await xata.db.conversationMembers
      .filter({
        memberId: memberId,
      })
      .getAll();

    const conversations = await Promise.all(
      conversationMembers?.map(async (membership: any) => {
        const conversation = await xata.db.conversations.read(
          membership.conversationId?.id
        );

        if (!conversation) {
          console.error("conversation could not be found");
        }

        return conversation;
      })
    );

    const conversationWithDetails = await Promise.all(
      conversations?.map(async (conversation: any, index: any) => {
        const allConversationMemberships = await xata.db.conversationMembers
          .filter({
            conversationId: conversation?.id,
          })
          .getAll();

        const otherMembership = allConversationMemberships.filter(
          (membership) => membership?.memberId?.id !== memberId
        )[0];

        if (!otherMembership || !otherMembership.memberId?.id) {
          console.error("Other membership or member ID not found.");
          return null;
        }

        // Ensure the ID is valid before making the read call
        const otherMember = await xata.db.nextauth_users.read(
          otherMembership.memberId.id
        );

        if (!conversation?.lastMessageId?.id) {
          console.error("No lastMessageId found in the conversation");
          return null; // Handle missing lastMessageId
        }

        const lastMessageId = conversation.lastMessageId.id;

        // Ensure lastMessageId is a string
        if (typeof lastMessageId !== "string") {
          console.error("Invalid lastMessageId");
          return null;
        }

        const message = await xata.db.messages.read(lastMessageId);
        if (!message || message === undefined) {
          console.error("Message could not be found");
          return null; // Handle missing message
        }

        // Ensure lastMessageId is a string
        if (typeof message?.senderId?.id !== "string") {
          console.error("Invalid lastMessageId");
          return null;
        }

        const sender = await xata.db.nextauth_users.read(message?.senderId?.id);
        if (message.type != undefined) {
          const content = getMessageContent(
            message.type,
            message.content as unknown as string
          );
        }

        return {
          ...conversation,
          otherMember: otherMember,
          lastMessageContent: message.content,
          lastMessageSender: sender?.name,
        };
      })
    );

    return NextResponse.json({
      success: true,
      data: { conversationMembers, conversations, conversationWithDetails },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
