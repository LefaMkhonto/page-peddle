"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "next-auth/react";

import { Menu } from "lucide-react";

export default function CustomDropDown() {
  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger className="bg-gray-200 rounded-full flex px-4 py-2">
          <Menu className="justify-self-start mr-2" />
          Menu
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <a href="/boughtBooks">
            <DropdownMenuItem>Bought books</DropdownMenuItem>
          </a>
          <a href="/sellingBooks">
            <DropdownMenuItem>Books you're selling</DropdownMenuItem>
          </a>
          <a href="/accountDetails">
            <DropdownMenuItem className="font-bold">
              Account Details
            </DropdownMenuItem>
          </a>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
