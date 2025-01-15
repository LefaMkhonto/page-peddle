"use client";

import React from "react";
import { Card } from "../../ui/card";
import { cn } from "@/lib/utils";
import { useConversations } from "@/hooks/useConversation";
import { ChevronLeftCircle } from "lucide-react";
import Link from "next/link";

type Props = React.PropsWithChildren<{
  title: string;
  action?: React.ReactNode;
}>;

const ItemList = ({ children, title, action: Action }: Props) => {
  const { isActive } = useConversations();
  return (
    <Card
      className={cn(" hidden h-full w-full lg:flex-none lg:w-80 p-2", {
        block: !isActive,
        "lg:block": isActive,
      })}
    >
      <div className="mb-4 flex items-center space-x-4">
        <Link href={"/"} className="block">
          <ChevronLeftCircle />
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">
          {title}
          {Action ? Action : null}
        </h1>
      </div>
      <div className="w-full h-full flex flex-col items-center justify-start gap-2">
        {children}
      </div>
    </Card>
  );
};

export default ItemList;
