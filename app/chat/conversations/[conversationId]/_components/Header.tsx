import { Card } from "@/components/ui/card";
import Link from "next/link";
import React from "react";
import { Avatar, AvatarFallback } from "@radix-ui/react-avatar";
import { ChevronLeftCircle, Settings, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  name: string | null | undefined;
};

const Header = ({ name }: Props) => {
  return (
    <Card className="w-full flex rounded-lg items-center p-2 justify-between">
      <div className="flex items-center gap-4">
        <Link href={"/chat/conversations"} className="block lg:hidden">
          <ChevronLeftCircle />
        </Link>
        <Avatar>
          <AvatarFallback>
            <User />
          </AvatarFallback>
        </Avatar>
        <h2 className="font-semibold">{name}</h2>
      </div>
    </Card>
  );
};

export default Header;
