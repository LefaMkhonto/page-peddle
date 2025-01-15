import { Card } from "@/components/ui/card";
import React, { Children } from "react";

type Props = React.PropsWithChildren<{}>;

const ConversationContainer = ({ children }: Props) => {
  return (
    <Card className="flex flex-col h-[calc(100svh-32px)] w-full p-2 lg:h-full gap-2">
      {children}
    </Card>
  );
};

export default ConversationContainer;
