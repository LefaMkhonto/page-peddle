"use client";

import { getXataClient } from "@/src/xata";
import { Button } from "@/components/ui/button";
import { ChevronLeftCircle, Heart } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import AlertDialogue from "@/components/common/AlertDialogue";
import Image from "next/image";
import CustomeAlertDialogContent from "@/components/custom/CustomAlertDialogContent";
import gen from "@codedipper/random-code";
import Footer from "@/components/common/Footer";
import Link from "next/link";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Info } from "lucide-react";

const xata = getXataClient();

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
  const authors = props.authors;
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  // add dynamic statements to show when the book has been sold or not based on whether someone hasw
  const [title, setTitle] = useState("Thank you for buying the book");
  const [description, setDescription] = useState(
    "Please discuss delivery with the seller via our messenger feature and the transaction will be completed."
  );
  const [secondHandSeller, setSecondHandSeller] = useState<any>(false);
  const [conversationID, setConversationID] = useState<string | null>(null);
  const [fill, setFill] = useState(false);

  const initialConditions = useCallback(async () => {
    const wishlistEntry = await xata.db.wishlist
      .filter({
        book: props.bookID,
        wishlister: props.userID,
      })
      .getFirst();
    if (props.userID != null) {
      const user = await xata.db.nextauth_users.read(props.userID);
      setSecondHandSeller(user?.second_hand_seller);

      const friends1 = await xata.db.friends
        .filter({
          user1: props.userID,
          user2: props.sellerID,
        })
        .getFirst();

      const friends2 = await xata.db.friends
        .filter({
          user1: props.sellerID,
          user2: props.userID,
        })
        .getFirst();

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
  }, [props.bookID, props.userID]);

  useEffect(() => {
    initialConditions();
  }, [initialConditions]);

  async function setWishlist() {
    const wishlist = await xata.db.wishlist
      .filter({
        book: props.bookID,
        wishlister: props.userID,
      })
      .getFirst();

    if (wishlist != null) {
      setFill(false);
      const remove = await xata.db.wishlist.delete(wishlist.id);
    } else {
      setFill(true);
      const add = await xata.db.wishlist.create({
        book: props.bookID,
        wishlister: props.userID,
      });
    }
  }

  async function secondHandDiscuss() {
    setOpen(true);
    if (conversationID != null) {
      const existingConversation = await xata.db.conversations.read(
        conversationID
      );

      if (!existingConversation) {
        const conversationId = await xata.db.conversations.create({});

        await xata.db.friends.create({
          user1: props.userID,
          user2: props.sellerID,
          conversationId: conversationId.id,
        });

        await xata.db.conversationMembers.create({
          memberId: props.userID,
          conversationId: conversationId.id,
        });
        await xata.db.conversationMembers.create({
          memberId: props.sellerID,
          conversationId: conversationId.id,
        });

        const messages = await xata.db.messages.create({
          type: "text",
          content: [
            "Hey I would like to negotiate the price of your book before I purchase it",
          ],
          image: null,
          senderId: props.userID,
          conversationId: conversationId.id,
        });

        await xata.db.conversations.update(conversationId.id, {
          lastMessageId: messages.id,
          bookId: props.bookID,
        });

        await fetch(`/api/chatEmail`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: props.sellerEmail,
            firstName: props.sellerName,
            senderFirstName: props.userName,
            message:
              "Hey I would like to negotiate the price of your book before I purchase it",
            type: "text",
          }),
        });

        setDescription(
          "The seller of the book has been notified on your intention to negotiate the price of the book. You may begin conversing using our chat feature."
        );
        setTitle("Negotiation began");
      } else if (existingConversation) {
        const messages = await xata.db.messages.create({
          type: "text",
          content: [
            "Hey I would like to negotiate the price of your book before I purchase it",
          ], // add title of book here
          image: null,
          senderId: props.userID,
          conversationId: existingConversation.id,
        });

        await xata.db.conversations.update(existingConversation.id, {
          lastMessageId: messages.id,
          bookId: props.bookID,
        });

        await fetch(`/api/chatEmail`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: props.sellerEmail,
            firstName: props.sellerName,
            senderFirstName: props.userName,
            message:
              "Hey I would like to negotiate the price of your book before I purchase it",
            type: "text",
          }),
        });

        setDescription(
          "The seller of the book has been notified on your intention to negotiate the price of the book. You may begin conversing using our chat feature."
        );
        setTitle("Negotiation began");
      }
    }

    setLoading(false);
  }

  async function handleSubmit() {
    setOpen(true);

    let date = new Date();
    date.setDate(date.getDate() + 7);

    const OrderNumber = gen();

    const users = await xata.db.Book.filter({
      user_id: props.userID,
      id: props.bookID,
    }).getMany();

    if (users.length != 0) {
      setDescription(
        "Please order from a book that you did not upload onto PagePeddle"
      );
      setTitle("You cannot order a book you've uploaded.");
    } else {
      const createOrder = xata.db.orders.create({
        user_id: props.userID,
        book_id: props.bookID,
        orderNumber: OrderNumber,
        cancelDate: date,
      });
      await fetch("/api/orderBook", {
        method: "POST",
        body: JSON.stringify({
          buyerName: props.userName,
          orderNumber: OrderNumber,
          imagesrc: props.imageSrc,
          email: props.userEmail,
          Isbn: props.isbn,
          school: props.school,
          sellerName: props.sellerName,
          sellerEmail: props.sellerEmail,
          title: props.name,
          bookID: props.bookID,
        }),
      });
      await fetch("/api/orderedBook", {
        method: "POST",
        body: JSON.stringify({
          buyerName: props.userName, //use name of the seller
          buyerEmail: props.userEmail, //use email of the seller
          imagesrc: props.imageSrc,
          email: props.sellerEmail,
          Isbn: props.isbn,
          school: props.school,
          merchantName: props.sellerName,
          title: props.name,
          bookID: props.bookID,
        }),
      });
      if (props.bookID != undefined) {
        const update = xata.db.Book.update(props.bookID, {
          sold: true,
        });
      }
      const wishlistItems = await xata.db.wishlist
        .filter({
          book: props.bookID,
        })
        .getMany();

      const wishlistIDs = wishlistItems.map((wishlist) => wishlist.id);
      await xata.db.wishlist.delete(wishlistIDs);

      if (conversationID != null) {
        const existingConversation = await xata.db.conversations.read(
          conversationID
        );

        if (!existingConversation) {
          const conversationId = await xata.db.conversations.create({});

          await xata.db.friends.create({
            user1: props.userID,
            user2: props.sellerID,
            conversationId: conversationId.id,
          });

          await xata.db.conversationMembers.create({
            memberId: props.userID,
            conversationId: conversationId.id,
          });
          await xata.db.conversationMembers.create({
            memberId: props.sellerID,
            conversationId: conversationId.id,
          });

          const messages = await xata.db.messages.create({
            type: "text",
            content: ["Hey I have just ordered your book,"], // add title of book here
            image: null,
            senderId: props.userID,
            conversationId: conversationId.id,
          });

          await xata.db.conversations.update(conversationId.id, {
            lastMessageId: messages.id,
            bookId: props.bookID,
          });
        } else if (existingConversation) {
          const messages = await xata.db.messages.create({
            type: "text",
            content: ["Hey I have just ordered your book,"], // add title of book here
            image: null,
            senderId: props.userID,
            conversationId: existingConversation.id,
          });

          await xata.db.conversations.update(existingConversation.id, {
            lastMessageId: messages.id,
            bookId: props.bookID,
          });
        }
      }
    }
    setLoading(false);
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

      <div className="flex flex-col max-w-[800px]">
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
            <p className="font-bold text-lg mb-2">R{props.price}.00</p>
            {secondHandSeller === true && (
              <Button
                className="bg-green-600 hover:bg-green-400 justify-items-start mb-2"
                onClick={secondHandDiscuss}
              >
                <p className="text-base font-black">Negotiate Price</p>
              </Button>
            )}
            <Button
              className="bg-green-600 hover:bg-green-400 text-base font-black"
              onClick={handleSubmit}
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
        <CustomeAlertDialogContent
          title={title} //information of the user sent via email and also pops up in the orders page.
          description={description}
        />
      </AlertDialogue>
    </div>
  );
}
