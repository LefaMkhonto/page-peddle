import ConversationContainer from "@/components/chat/conversation/ConversationContainer";
import React from "react";
import { getXataClient } from "@/src/xata";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { Loader2 } from "lucide-react";
import Header from "./_components/Header";
import Body from "./_components/body/Body";
import ChatInput from "./_components/input/ChatInput";

const ConversationPage = async ({
  params,
}: {
  params: { conversationId: string };
}) => {
  const xata = getXataClient();
  const session = await getServerSession(authConfig);

  if (!session?.user?.email) {
    console.error("No session found");
    return null; // Handle unauthenticated users
  }

  const dbUser = await xata.db.nextauth_users
    .filter({
      email: session.user.email,
    })
    .getFirst();

  const conversation = await xata.db.conversations.read(params.conversationId);

  if (!conversation) {
    console.error("Conversation could not be found");
    return null;
  }

  const membership = await xata.db.conversationMembers
    .filter({
      memberId: dbUser?.id,
      conversationId: conversation.id,
    })
    .getFirst();

  if (!membership) {
    console.error("You arent a member of this conversation");
  }

  const allConversationMemberships = await xata.db.conversationMembers
    .filter({
      conversationId: params.conversationId,
    })
    .getAll();

  const otherMembership = allConversationMemberships.filter(
    (membership) => membership?.memberId?.id !== dbUser?.id
  )[0];

  if (!otherMembership || !otherMembership.memberId?.id) {
    console.error("Other membership or member ID not found.");
    return null;
  }

  const otherMemberDetails = await xata.db.nextauth_users.read(
    otherMembership.memberId.id
  );

  ///////////mesages functionality

  return conversation === undefined ? (
    <div className="w-full h-full flex items-center">
      {" "}
      <Loader2 className="h-8 w-8" />
    </div>
  ) : conversation === null ? (
    <p className="w-full h-full flex items-center"> conversation not found</p>
  ) : (
    <ConversationContainer>
      <Header
        name={
          otherMemberDetails?.name + " " + otherMemberDetails?.surname || ""
        }
      ></Header>
      <Body conversationID={conversation.id} />
      <ChatInput
        conversationId={conversation.id}
        senderId={dbUser?.id}
        senderFirstName={dbUser?.name}
        recieverEmail={otherMemberDetails?.email}
        recieverFirstName={otherMemberDetails?.name}
      />
    </ConversationContainer>
  );
};

export default ConversationPage;
