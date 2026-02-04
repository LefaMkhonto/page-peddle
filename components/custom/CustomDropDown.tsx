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
          {props.session && (
            <>
              <Link href={"/ordered-books"}>
                <DropdownMenuItem>Ordered Books</DropdownMenuItem>
              </Link>
              <Link href={"/uploaded-books"}>
                <DropdownMenuItem>Uploaded Books</DropdownMenuItem>
              </Link>
              <Link href={"/wishlist"}>
                <DropdownMenuItem>Wishlist</DropdownMenuItem>
              </Link>
              <Link href={"/finances"}>
                <DropdownMenuItem>Finances</DropdownMenuItem>
              </Link>
              <DropdownMenuSeparator />
            </>
          )}
          {/* {props.session && (
            <Link href={"/ordered-new-books"}>
              <DropdownMenuItem>New Textbook Orders</DropdownMenuItem>
            </Link>
          )} */}
          {props.admin && (
            <Link href={"/admin"}>
              <DropdownMenuItem className="font-bold">Admin</DropdownMenuItem>
            </Link>
          )}
          {props.session && (
            <Link href={"/account-details"}>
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
