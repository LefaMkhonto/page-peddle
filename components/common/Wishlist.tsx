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
import { SkeletonCard } from "../custom/CustomSkeleton";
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
        condition={record.condition}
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
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  });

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

      const books = await Promise.all(bookPromises);
      const validBooks = books.filter((book) => book !== null);
      setBookRecords(validBooks);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center">
      {isLoading === true && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mxlg:grid-cols-5 hxlg:grid-cols-6 m gap-4 bg-white w-full p-4 justify-center">
          {Array.from({ length: 30 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      )}
      {isLoading === false && records.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mxlg:grid-cols-5 hxlg:grid-cols-6 m gap-4 bg-white w-full p-4 justify-center">
          {bookRecords.map((record: any) => createCard(record))}
        </div>
      )}
      {isLoading === false && records.length === 0 && (
        <div className="mx-4">
          <NoResults page="wishlist" />
        </div>
      )}
    </div>
  );
}
