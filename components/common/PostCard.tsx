"use client";

import { Heart } from "lucide-react";
import { Button } from "../ui/button";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getXataClient } from "@/src/xata";

interface PostCardProps {
  postId: string;
  bookID: string;
  userID: string;
  url: string;
  title: string;
  condition: string;
  school: string;
  price: number;
}

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export function PostCard(props: PostCardProps) {
  const [fill, setFill] = useState(false);
  const pathname = usePathname();

  const router = useRouter();
  const handleClick = () => {
    router.push(pathname + "/" + props.postId);
  };

  const wishlist = useCallback(async () => {
    const wishlistEntryRes = await fetch(
      `${baseUrl}/api/database/wishlist/getWishlistEntry?bookId=${props.bookID}&wishlister=${props.userID}`
    );

    const wishlistEntryData = await wishlistEntryRes.json();
    if (wishlistEntryData.success != true) {
      console.error("Error:", wishlistEntryData.error);
    }
    const wishlistEntry = wishlistEntryData.data;

    if (wishlistEntry != null) {
      setFill(true);
    } else {
      setFill(false);
    }
  }, [props.bookID, props.userID]);

  useEffect(() => {
    wishlist();
  }, [wishlist]);

  async function setWishlist() {
    const wishlistEntryRes = await fetch(
      `${baseUrl}/api/database/wishlist/getWishlistEntry?bookId=${props.bookID}&wishlister=${props.userID}`
    );
    const wishlistEntryData = await wishlistEntryRes.json();
    if (wishlistEntryData.success != true) {
      console.error("Error:", wishlistEntryData.error);
    }
    const wishlist = wishlistEntryData.data;

    if (wishlist != null && props.userID != null) {
      setFill(false);
      const removeRes = await fetch(
        `${baseUrl}/api/database/wishlist/deleteWishlistItem?wishlistId=${wishlist.id}`
      );
      const removeData = await removeRes.json();
      if (removeData.success != true) {
        console.error("Error:", removeData.error);
      }
      const remove = removeData.success;
    } else if (wishlist === null && props.userID != null) {
      setFill(true);
      const createWishlistItemRes = await fetch(
        `${baseUrl}/api/database/wishlist/createWishlistItem?bookId=${props.bookID}&wishlister=${props.userID}`
      );
      const createWishlistItemData = await createWishlistItemRes.json();
      if (createWishlistItemData.success != true) {
        console.error("Error:", createWishlistItemData.error);
      }
      const createWishlistItem = createWishlistItemData.success;
    } else {
      router.push("/login");
    }
  }
  return (
    <div className="flex flex-col p-4 ring-1 ring-black max-w-[300px] rounded-md gap-y-2">
      <div className=" flex flex-col justify-items-center items-center">
        <Image
          src={props.url}
          width={300}
          height={300}
          alt="Book display picture"
          className="rounded-md"
        ></Image>{" "}
        <Button
          className="bg-gray-50 hover:bg-green-50 absolute "
          size="icon"
          variant="ghost"
          onClick={setWishlist}
        >
          {fill === true ? (
            <Heart color="#22c55e" fill="#22c55e" size={13} />
          ) : (
            <Heart color="#22c55e" size={13} />
          )}
        </Button>
      </div>
      <h1 className="text-lg font-black line-clamp-1 overflow-hidden text-ellipsis">
        {props.title}
      </h1>
      <p className="text-sm ">{props.school}</p>
      <p className="text-sm ">Condition- {props.condition}</p>

      <Button
        className="bg-green-600 hover:bg-green-400 justify-items-start"
        onClick={handleClick}
      >
        <p className="text-base font-black">R{props.price}.00</p>
      </Button>
    </div>
  );
}
