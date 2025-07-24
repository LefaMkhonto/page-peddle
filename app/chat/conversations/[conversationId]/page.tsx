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
  const session = await getServerSession(authConfig);

  if (!session?.user?.email) {
    console.error("No session found");
    return null; // Handle unauthenticated users
  }

  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const userRes = await fetch(
    `${baseUrl}/api/database/user/getUserByEmail?email=${session?.user?.email}`
  );
  const userData = await userRes.json();
  if (userData.success != true) {
    console.error("Error:", userData.error);
  }
  const dbUser = userData.data;

  const conversationRes = await fetch(
    `${baseUrl}/api/database/messages/getConversationByConversationId?conversationId=${params.conversationId}`
  );
  const conversationData = await conversationRes.json();
  if (conversationData.success != true) {
    console.error("Error:", conversationData.error);
  }
  const conversation = conversationData.data;

  const bookid = conversation?.bookId?.id;

  const bookRes = await fetch(
    `${baseUrl}/api/database/book/getBookById?bookId=${bookid}`
  );
  const bookData = await bookRes.json();
  if (bookData.success != true) {
    console.error("Error:", bookData.error);
    return null;
  }
  const book = bookData.data;

  const owner = book?.user_id?.id === dbUser?.id ? true : false;

  if (!conversation) {
    console.error("Conversation could not be found");
    return null;
  }

  const membershipRes = await fetch(
    `${baseUrl}/api/database/messages/getConversationMember?conversationId=${conversation.id}&memberId=${dbUser?.id}`
  );
  const membershipData = await membershipRes.json();
  if (membershipData.success != true) {
    console.error("Error:", membershipData.error);
    return null;
  }
  const membership = membershipData.data;

  if (!membership) {
    console.error("You arent a member of this conversation");
  }

  const allConversationMembershipsRes = await fetch(
    `${baseUrl}/api/database/messages/getAllConversationMemberships?conversationId=${conversation.id}`
  );
  const allConversationMembershipsData =
    await allConversationMembershipsRes.json();
  if (allConversationMembershipsData.success != true) {
    console.error("Error:", allConversationMembershipsData.error);
    return null;
  }
  const allConversationMemberships = allConversationMembershipsData.data;

  const otherMembership = allConversationMemberships.filter(
    (membership: { memberId: { id: any } }) =>
      membership?.memberId?.id !== dbUser?.id
  )[0];

  if (!otherMembership || !otherMembership.memberId?.id) {
    console.error("Other membership or member ID not found.");
    return null;
  }

  const otherMemberDetailsRes = await fetch(
    `${baseUrl}/api/database/user/getUserById?userId=${otherMembership.memberId.id}`
  );
  const otherMemberDetailsData = await otherMemberDetailsRes.json();
  if (otherMemberDetailsData.success != true) {
    console.error("Error:", otherMemberDetailsData.error);
  }
  const otherMemberDetails = otherMemberDetailsData.data;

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
        bookID={book?.id}
        sold={book?.sold}
        owner={owner}
      ></Header>
      <Body conversationID={conversation.id} email={dbUser.email} />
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
