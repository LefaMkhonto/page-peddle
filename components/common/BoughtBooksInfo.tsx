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

function createCard(record: any) {
  return (
    <BoughtBookCard
      key={record.id}
      postId={record.id}
      title={record.name}
      Isbn={record.isbn}
      school={record.school}
      price={record.price}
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

  useEffect(() => {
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
      }
    }
    fetchData();
  });

  return (
    <div className="flex min-h-screen flex-col items-center">
      <div className="flex justify-between bg-gray-50 w-full p-4 ">
        {records.length === 0 ? (
          <NoResults page="boughtBooks" />
        ) : (
          records.map((record) => createCard(record))
        )}
      </div>
    </div>
  );
}
