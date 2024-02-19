"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard } from "@/components/common/PostCard";
import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import { record } from "zod";
import BookSellingCard from "./BookSellingCard";
const xata = getXataClient();

function createCard(record: any) {
  return (
    <BookSellingCard
      key={record.id}
      postId={record.id}
      title={record.name}
      Isbn={record.isbn}
      school={record.school}
      price={record.price}
    />
  );
}

export default function SellBooksInfo(props: any) {
  const [records, setRecords] = useState<any[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const dbUser = await xata.db.nextauth_users
          .filter({
            email: props.email,
          })
          .getFirst();
        console.log(dbUser);
        const data = await xata.db.Book.filter({
          user_id: dbUser?.id,
        }).getMany();
        console.log(data);

        setRecords(data);
      } catch (error) {
        console.error("Error fetching records:", error);
      }
    }
    fetchData();
  });

  return (
    <div className="flex min-h-screen flex-col items-center">
      <Navbar />
      <div className="flex justify-between bg-gray-50 w-full p-4 ">
        {records.map((record) => createCard(record))}
      </div>
    </div>
  );
}
