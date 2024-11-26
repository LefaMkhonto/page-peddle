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

export default function CustomDropDown(props: any) {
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
          {props.session && (
            <a href="/accountDetails">
              <DropdownMenuItem className="font-bold">
                Account Details
              </DropdownMenuItem>
            </a>
          )}
          {!props.session && (
            <a href="/login">
              <DropdownMenuItem className="font-bold">Login</DropdownMenuItem>
            </a>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
