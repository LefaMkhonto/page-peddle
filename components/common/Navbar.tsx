"use client";

import Link from "next/link";
import Image from "next/image";
import CustomDropDown from "../custom/CustomDropDown";
import { Mail, ShoppingCart } from "lucide-react";
import { useState, useEffect } from "react";

export default function Navbar(props: any) {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (props.userId) {
      fetchCartCount();
    }
  });

  const fetchCartCount = async () => {
    try {
      const response = await fetch(
        `/api/database/cart/getAllCartBooksByUserId?userId=${props.userId}`,
      );
      const data = await response.json();

      if (data.success && Array.isArray(data.data)) {
        setCartCount(data.data.length);
      }
    } catch (error) {
      console.error("Failed to fetch cart count:", error);
    }
  };

  return (
    <div className="w-full filter drop-shadow-md">
      <nav className="h-[100px] bg-white w-full sticky top-0 flex justify-between items-center">
        <span className="mx-1 sm:mx-6">
          <Link href={"/"}>
            <Image
              src={"/PPLogo.png"}
              alt="PagePeddle logo"
              width={170}
              height={96.62}
              className="align-middle justify-self-start ml-3"
            />
          </Link>
        </span>
        <div className="flex flex-row align-middle justify-self-end mx-6 items-center space-x-6">
          {/* {props.session && (
            <Link href="/cart" className="relative">
              <ShoppingCart color="#22c55e" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>
          )} */}
          {props.session && (
            <Link href={"/chat/conversations"}>
              <Mail color="#22c55e" />
            </Link>
          )}
          <CustomDropDown session={props.session} admin={props.admin} />
        </div>
      </nav>
      <div className="h-[1px] w-full bg-black"></div>
    </div>
  );
}
