"use client";

import React from "react";
import { getXataClient } from "@/src/xata";
import { format } from "date-fns";

import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { cn } from "@/lib/utils";
import Image from "next/image";

type Props = {
  fromCurrentUser: boolean;
  lastByUser: boolean;
  content: string[];
  createdAt: string | number;
  type: string;
  url: string;
};

const Message = ({
  fromCurrentUser,
  lastByUser,
  content,
  createdAt,
  type,
  url,
}: Props) => {
  const formatTime = (timestamp: string | number) => {
    return format(new Date(timestamp), "HH:mm");
  };
  return (
    <div className={cn("flex items-end", { "justify-end": fromCurrentUser })}>
      <div
        className={cn("flex flex-col w-full mx-2", {
          "order-1 items-end": fromCurrentUser,
          "order-2 items-start": !fromCurrentUser,
        })}
      >
        <div
          className={cn("px-4 py-2 rounded-lg max-w-[70%]", {
            "bg-green-600 text-primary-foreground": fromCurrentUser,
            "bg-secondary text-secondary-foreground": !fromCurrentUser,
            "rounded-br-none": !lastByUser && fromCurrentUser,
            "rounded-bl-none": !lastByUser && !fromCurrentUser,
          })}
        >
          {type === "text" && (
            <div className="text-wrap break-words whitespace-pre-wrap">
              {content}
              <p
                className={cn("text-xs flex w-full my-1", {
                  "text-primary-foreground justify-end": fromCurrentUser,
                  "text-secondary-foreground justify-start": !fromCurrentUser,
                })}
              >
                {formatTime(createdAt)}
              </p>
            </div>
          )}
          {type === "image" && (
            <div className="text-wrap break-words whitespace-pre-wrap">
              <Image
                src={url}
                width={200}
                height={200}
                alt="Sent/Recieved image"
                className="rounded-md"
              />
              <p
                className={cn("text-xs flex w-full my-1", {
                  "text-primary-foreground justify-end": fromCurrentUser,
                  "text-secondary-foreground justify-start": !fromCurrentUser,
                })}
              >
                {formatTime(createdAt)}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Message;
