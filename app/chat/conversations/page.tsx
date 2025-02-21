import { Metadata } from "next";
import ConversationFallback from "@/components/chat/conversation/ConversationFalllbact";
import React from "react";
import { getXataClient } from "@/src/xata";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
const xata = getXataClient();

export const metadata: Metadata = {
  title: "Conversations",
};

type Props = {};
const ConversationsPage = async (props: Props) => {
  const session = await getServerSession(authConfig);
  const dbUser = await xata.db.nextauth_users
    .filter({
      email: session?.user?.email,
    })
    .getFirst();

  // If there's no session or no user, redirect to login
  if (!session || !session.user) {
    return redirect("/login");
  }

  // If the user is not found in the database (e.g., account deleted), redirect to a logout page
  if (!dbUser) {
    return redirect("/logout");
  }
  return <ConversationFallback />;
};

export default ConversationsPage;
