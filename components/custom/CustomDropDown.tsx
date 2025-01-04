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
import Link from "next/link";

export default function CustomDropDown(props: any) {
  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger className="bg-white ring ring-green-600 rounded-full flex px-4 py-2 hover:bg-green-50">
          <Menu className="justify-self-start mr-2" />
          Menu
        </DropdownMenuTrigger>
        <DropdownMenuContent className="mr-3">
          <Link href={"/boughtBooks"}>
            <DropdownMenuItem>Ordered Books</DropdownMenuItem>
          </Link>
          <Link href={"/sellingBooks"}>
            <DropdownMenuItem>Uploaded Books</DropdownMenuItem>
          </Link>
          <Link href={"/wishlist"}>
            <DropdownMenuItem>Wishlist</DropdownMenuItem>
          </Link>
          {props.session && (
            <Link href={"/accountDetails"}>
              <DropdownMenuItem className="font-bold">
                Account Details
              </DropdownMenuItem>
            </Link>
          )}
          {!props.session && (
            <Link href={"/login"}>
              <DropdownMenuItem className="font-bold">Login</DropdownMenuItem>
            </Link>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
