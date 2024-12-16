"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard } from "@/components/common/PostCard";
import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import { record } from "zod";
import BoughtBookCard from "./BoughtBookCard";
import { propagateServerField } from "next/dist/server/lib/render-server";
import NoResults from "./NoResults";
const xata = getXataClient();

interface WishlistProps {
  user: string;
  email: string | null | undefined;
}

export default function Wishlist(props: WishlistProps) {
  function createCard(record: any) {
    return (
      <PostCard
        key={record.id}
        postId={record.id}
        title={record.name}
        isbn={record.isbn}
        school={record.school}
        price={record.price}
        url={record.picture[0].url}
        bookID={record.id}
        userID={props.user}
      />
    );
  }

  const [records, setRecords] = useState<any[]>([]);
  const [bookRecords, setBookRecords] = useState<any[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const dbUser = await xata.db.nextauth_users
          .filter({
            email: props.email,
          })
          .getFirst();
        const data = await xata.db.wishlist // gets the books the user wishlisted
          .filter({
            wishlister: dbUser?.id,
          })
          .getMany();

        setRecords(data);
        const bookPromises = data.map(async (record: any) => {
          const book = await xata.db.Book.read(record.book); // gets information on the book the user ordered
          return book;
        });

        console.log("these are the book", bookPromises);
        const books = await Promise.all(bookPromises);
        const validBooks = books.filter((book) => book !== null);
        setBookRecords(validBooks);
      } catch (error) {}
    }
    fetchData();
  });

  return (
    <div className="flex min-h-screen flex-col items-center">
      <div className="flex justify-between bg-gray-50 w-full p-4 ">
        {bookRecords.length === 0 ? (
          <NoResults page="wishlist" />
        ) : (
          bookRecords.map((record) => createCard(record))
        )}
      </div>
    </div>
  );
}
