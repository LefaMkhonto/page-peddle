"use client";

import { getXataClient } from "@/src/xata";
import { Button } from "@/components/ui/button";
import { ChevronLeftCircle, Heart } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback, useTransition } from "react";
import AlertDialogue from "@/components/common/AlertDialogue";
import Image from "next/image";
import CustomAlertDialogNoButton from "@/components/custom/customAlertDialogNoButton";

import Link from "next/link";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Info } from "lucide-react";
import { secondHandDiscuss } from "@/actions/second-hand-discuss";

import { checkout } from "@/actions/checkout";
import { FormSuccess } from "../custom/customFormSuccess";

interface BookInformationProps {
  bookID: string | undefined;
  userID: string | null;
  sellerID: string | null | undefined;
  name: string | null | undefined;
  imageSrc: string | null | undefined;
  isbn: number | null | undefined;
  school: string | null | undefined;
  price: number | null | undefined;
  schoolValue: string | null | undefined;
  userName: string | null | undefined;
  userEmail: string | null | undefined;
  sellerName: string | null | undefined;
  sellerEmail: string | null | undefined;
  authors: string[] | null | undefined;
  description: string | null | undefined;
  condition: string | null | undefined;
  page: "wishlist" | "bookInfo";
}

export default function BookInformation(props: BookInformationProps) {
  const router = useRouter();
  const authors = props.authors;
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  // add dynamic statements to show when the book has been sold or not based on whether someone hasw
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [secondHandSeller, setSecondHandSeller] = useState<any>(false);
  const [conversationID, setConversationID] = useState<string | null>(null);
  const [fill, setFill] = useState(false);

  const transactionFee = 11.5;

  const serviceFee = props.price
    ? Number(Number(props.price * 0.1).toFixed(2))
    : null;

  if (serviceFee == null) {
    throw new Error("Price is null");
  }

  const total = props.price
    ? Number((Number(props.price) + serviceFee + transactionFee).toFixed(2))
    : null;

  const initialConditions = useCallback(async () => {
    const wishlistEntryRes = await fetch(
      `/api/database/wishlist/getWishlistEntry?bookId=${props.bookID}&wishlister=${props.userID}`
    );
    const wishlistEntryData = await wishlistEntryRes.json();
    if (wishlistEntryData.success != true) {
      console.error("Error:", wishlistEntryData.error);
    }

    const wishlistEntry = wishlistEntryData.data;

    if (props.userID != null) {
      const userRes = await fetch(
        `/api/database/user/getUserById?userId=${props.userID}`
      );
      const userData = await userRes.json();
      if (userData.success != true) {
        console.error("Error:", userData.error);
      }
      const user = userData.data;

      setSecondHandSeller(user?.second_hand_seller);

      const friends1Res = await fetch(
        `/api/database/chat/friends/getFriendsByIds?user1=${props.userID}&user2=${props.sellerID}`
      );
      const friends1Data = await friends1Res.json();
      if (friends1Data.success != true) {
        console.error("Error:", friends1Data.error);
      }
      const friends1 = friends1Data.data;

      const friends2Res = await fetch(
        `/api/database/chat/friends/getFriendsByIds?user1=${props.sellerID}&user2=${props.userID}`
      );
      const friends2Data = await friends2Res.json();
      if (friends2Data.success != true) {
        console.error("Error:", friends2Data.error);
      }
      const friends2 = friends2Data.data;

      if (friends1?.conversationId) {
        setConversationID(friends1?.conversationId?.id); // Ensure it's a string
      } else if (friends2?.conversationId) {
        setConversationID(friends2?.conversationId?.id);
      }
    }

    if (wishlistEntry != null) {
      setFill(true);
    } else {
      setFill(false);
    }
  }, [props.bookID, props.userID, props.sellerID]);

  useEffect(() => {
    initialConditions();
  }, [initialConditions]);

  async function setWishlist() {
    const wishlistEntryRes = await fetch(
      `/api/database/wishlist/getWishlistEntry?bookId=${props.bookID}&wishlister=${props.userID}`
    );
    const wishlistEntryData = await wishlistEntryRes.json();
    if (wishlistEntryData.success != true) {
      console.error("Error:", wishlistEntryData.error);
    }
    const wishlist = wishlistEntryData.data;

    if (wishlist != null) {
      setFill(false);
      const removeRes = await fetch(
        `/api/database/wishlist/deleteWishlistItem?wishlistId=${wishlist.id}`
      );
      const removeData = await removeRes.json();
      if (removeData.success != true) {
        console.error("Error:", removeData.error);
      }
      const remove = removeData.success;
    } else {
      setFill(true);
      const createWishlistItemRes = await fetch(
        `/api/database/wishlist/createWishlistItem?bookId=${props.bookID}&wishlister=${props.userID}`
      );
      const createWishlistItemData = await createWishlistItemRes.json();
      if (createWishlistItemData.success != true) {
        console.error("Error:", createWishlistItemData.error);
      }
      const createWishlistItem = createWishlistItemData.success;
    }
  }

  async function secondHandDiscussSubmit() {
    setOpen(true);
    setLoading(true);

    startTransition(() => {
      secondHandDiscuss(
        conversationID,
        props.userID,
        props.sellerID,
        props.sellerEmail,
        props.sellerName,
        props.userName,
        props.bookID
      )
        .then((data) => {
          setTitle(data.title ?? "No title");
          setDescription(data.description ?? "No description available.");
          setLoading(false);
        })
        .catch((err) => {
          console.error("Discuss error:", err);
          setTitle("An error occurred");
          setDescription("Please try again later.");
          setLoading(false);
        });
    });
  }

  async function handleSubmit() {
    setOpen(true);
    setLoading(true);

    startTransition(() => {
      checkout(total, props.userID, props.sellerID, props.bookID)
        .then((data) => {
          if (data.submittedBooks === true) {
            setTitle("You cannot order a book you've uploaded.");
            setDescription(
              "Please order from a book that you did not upload onto PagePeddle"
            );
            setTimeout(() => {
              router.push("/");
            }, 5000);
          } else if (data.success === true) {
            setTitle("Redirecting to payment page...");
            setDescription(
              "You will be redirected to the payment page. Please complete the payment to finalize your order."
            );
            router.push(data.checkoutLink);
          } else {
            setTitle("An error occurred while trying to submit the book");
            setDescription(
              "Please try again later or contact support if the problem persists."
            );
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error("Checkout error:", err);
          setTitle("An unexpected error occurred");
          setDescription("Please try again later.");
          setLoading(false);
        });
    });
  }

  return (
    <div className="my-6 sm:my-12 flex flex-col items-center bg-white">
      <div className="flex items-center gap-4 max-w-[700px] w-full px-4">
        {props.page === "bookInfo" && (
          <Link
            href={"/search?isbn=" + props.isbn + "&school=" + props.schoolValue}
          >
            <div className="flex-shrink-0">
              <ChevronLeftCircle
                className="w-15 h-15"
                strokeWidth={2}
                absoluteStrokeWidth={true}
              />
            </div>
          </Link>
        )}
        {props.page === "wishlist" && (
          <Link href={"/wishlist"}>
            <div className="flex-shrink-0">
              <ChevronLeftCircle
                className="w-15 h-15"
                strokeWidth={2}
                absoluteStrokeWidth={true}
              />
            </div>
          </Link>
        )}
        <h1 className="text-3xl flex-grow font-extrabold">{props.name}</h1>
      </div>

      <div className="flex flex-col max-w-[800px] mt-2">
        <div className="flex flex-col sm:flex-row p-4 mlg:px-10 my-4 ring-1 ring-black rounded-lg mx-4 space-y-2 justify-between">
          <div className="flex flex-col justify-items-center items-center">
            {props.imageSrc != undefined && (
              <Image
                src={props.imageSrc}
                width={260}
                height={200}
                alt="Book display picture"
                className="rounded-md min-w-[260]"
              ></Image>
            )}
            <Button
              className="bg-gray-50 hover:bg-green-50 absolute "
              onClick={setWishlist}
            >
              {fill === true ? (
                <Heart color="#22c55e" fill="#22c55e" />
              ) : (
                <Heart color="#22c55e" />
              )}
            </Button>
          </div>
          <div className="flex flex-col justify-between">
            <p className="font-bold text-md">Posted by {props.sellerName}</p>
            <p className="font-md text-md">{props.school}</p>
            <div className="flex space-x-2">
              <p className="font-md text-md">Condition- {props.condition}</p>
              <Popover>
                <PopoverTrigger>
                  <Info color="#22c55e" />
                </PopoverTrigger>
                <PopoverContent className="ring-1 ring-black m-4">
                  <div className="space-y-2">
                    <h2 className="font-bold">Book Condition Guide</h2>
                    <div className="py-2">
                      <h3 className="font-md text-sm">Excellent</h3>
                      <p className="text-xs text-gray-700">
                        Practically fresh off the bookstore shelf! No tears, no
                        missing pages, and not a single scribble or highlighter
                        mark. It’s the unicorn of used books.
                      </p>
                    </div>
                    <div>
                      <h3 className="font-md text-sm"> Average</h3>
                      <p className="text-xs text-gray-700">
                        Been through a few study sessions, but still holding
                        strong! No major tears or missing pages, and just a
                        sprinkle of notes or highlights here and there. Ready
                        for another round of learning.
                      </p>
                    </div>
                    <div>
                      <h3 className="font-md text-sm">Acceptable</h3>
                      <p className="text-xs text-gray-700">
                        This book has seen some things—notes, highlights, and
                        maybe a few coffee stains—but all the pages are there
                        and readable. It’s well-loved and ready to share its
                        wisdom with you.
                      </p>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <Separator className="my-3 bg-black" />
            <p className="font-bold text-lg mb-2">R{total}</p>
            <Popover>
              <PopoverTrigger className="underline font-black">
                Price breakdown
              </PopoverTrigger>
              <PopoverContent className="ring-1 ring-black w-64">
                <div className="space-y-2">
                  <h2 className="font-bold text-lg mb-2">Price breakdown</h2>
                  <div className="flex justify-between">
                    <span>Book price</span>
                    <span>R{props.price}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Service fee (10%)</span>
                    <span>R{serviceFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Transaction fee (R10 + VAT)</span>
                    <span>R{transactionFee}</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span>R{total}</span>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            {secondHandSeller === true && (
              <Button
                className="bg-green-600 hover:bg-green-400 justify-items-start mb-2"
                onClick={secondHandDiscussSubmit}
                disabled={isPending}
              >
                <p className="text-base font-black">Negotiate Price</p>
              </Button>
            )}
            <Button
              className="bg-green-600 hover:bg-green-400 text-base font-black"
              onClick={handleSubmit}
              disabled={isPending}
            >
              Order book
            </Button>
          </div>
        </div>
        <div className="mx-4 space-y-3 mb-4">
          <h1 className="font-bold text-2xl">About the book</h1>
          {authors && authors.length > 0 && (
            <p className="font-bold text-md">
              Author:{" "}
              <span className="font-normal text-gray-700">
                {authors.join(", ")}
              </span>
            </p>
          )}
          <p className="font-bold text-md">
            ISBN:{" "}
            <span className="font-normal text-gray-700">{props.isbn}</span>
          </p>
          <p className="font-bold text-md">
            Description:{" "}
            <span className="font-normal text-gray-700">
              {props.description}
            </span>
          </p>
        </div>

        <div className="mx-4 space-y-3">
          <Separator className="bg-black" />
          <h1 className="font-bold text-2xl">Just some safety</h1>
          <p className="font-bold text-md">
            Pleade read our{" "}
            <Link href={"/safety-precautions"} className="underline">
              safety guidelines
            </Link>{" "}
            for your safety, before purchasing the book{" "}
          </p>
        </div>
      </div>
      <AlertDialogue open={open} loading={loading}>
        <CustomAlertDialogNoButton
          title={title} //information of the user sent via email and also pops up in the orders page.
          description={description}
        />
      </AlertDialogue>
    </div>
  );
}
