import ConversationFallback from "@/components/chat/conversation/ConversationFalllbact";
import ItemList from "@/components/chat/item-list/ItemList";
import React from "react";

type Props = {};

const FriendsPage = (props: Props) => {
  return (
    <>
      <ItemList title="Friends">Friends Page</ItemList>
      <ConversationFallback />
    </>
  );
};

export default FriendsPage;
