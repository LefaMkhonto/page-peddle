import { Metadata } from "next";
import ConversationFallback from "@/components/chat/conversation/ConversationFalllbact";
import React from "react";
import { getXataClient } from "@/src/xata";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { DevBundlerService } from "next/dist/server/lib/dev-bundler-service";

export const metadata: Metadata = {
  title: "Conversations",
};

type Props = {};
const ConversationsPage = async (props: Props) => {
  return <ConversationFallback />;
};

export default ConversationsPage;
