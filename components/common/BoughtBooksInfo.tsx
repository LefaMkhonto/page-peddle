"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard } from "@/components/common/PostCard";
import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import { record } from "zod";
import BoughtBookCard from "./BoughtBookCard";
import { SkeletonCard } from "../custom/CustomSkeleton";
import NoResults from "./NoResults";
const xata = getXataClient();

function createCard(record: any) {
  return (
    <BoughtBookCard
      key={record.id}
      postId={record.id}
      title={record.name}
      condition={record.condition}
      school={record.school}
      url={record.picture[0].url}
    />
  );
}

interface BoughtBooksInfoProps {
  email: string | null | undefined;
}

export default function BoughtBooksInfo(props: BoughtBooksInfoProps) {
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
      const data = await xata.db.orders // gets the books the user bought or ordered
        .filter({
          user_id: dbUser?.id,
        })
        .getMany();

      setRecords(data);
      const bookPromises = data.map(async (record: any) => {
        const book = await xata.db.Book.read(record.book_id); // gets information on the book the user ordered
        return book;
      });
      const books = await Promise.all(bookPromises);
      const validBooks = books.filter((book) => book !== null);
      setBookRecords(validBooks);
    } catch (error) {
      console.error("Error fetching records:", error);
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
          <NoResults page="boughtBooks" />
        </div>
      )}
    </div>
  );
}
