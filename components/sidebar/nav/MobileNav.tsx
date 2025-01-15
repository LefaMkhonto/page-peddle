"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TooltipContent } from "@/components/ui/tooltip";
import { useConversations } from "@/hooks/useConversation";
import { useNavigation } from "@/hooks/useNavigation";
import { Tooltip, TooltipTrigger } from "@radix-ui/react-tooltip";
import Link from "next/link";

const MobileNav = () => {
  const paths = useNavigation();

  const { isActive } = useConversations();

  if (isActive) return null;
  return (
    <Card className="fixed bottom-4 w-[calc(100vw-32px)] flex items-center h-16 p-2 lg:hidden">
      <nav className="w-full">
        <ul className="flex justify-evenly items-center ">
          {paths?.map((path, id) => {
            return (
              <li key={id} className="relative">
                <Link href={path.href}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon"
                        variant={path.active ? "default" : "outline"}
                      >
                        {path.icon}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{path.name}</p>
                    </TooltipContent>
                  </Tooltip>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div></div>
    </Card>
  );
};

export default MobileNav;
