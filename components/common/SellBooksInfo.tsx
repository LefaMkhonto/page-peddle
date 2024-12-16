"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard } from "@/components/common/PostCard";
import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import { record } from "zod";
import SellBookCard from "./SellBookCard";
import NoResults from "./NoResults";
const xata = getXataClient();

function createCard(record: any) {
  return (
    <SellBookCard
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

interface SellBooksInfoProps {
  email: string | null | undefined;
}

export default function SellBooksInfo(props: SellBooksInfoProps) {
  const [records, setRecords] = useState<any[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const dbUser = await xata.db.nextauth_users
          .filter({
            email: props.email,
          })
          .getFirst();

        const data = await xata.db.Book.filter({
          user_id: dbUser?.id,
        }).getMany();

        setRecords(data);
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
          <NoResults page="soldBooks" />
        ) : (
          records.map((record) => createCard(record))
        )}
      </div>
    </div>
  );
}
