"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard } from "@/components/common/PostCard";
import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import { record } from "zod";
import SellBookCard from "./SellBookCard";
import { SkeletonCard } from "../custom/CustomSkeleton";
import NoResults from "./NoResults";
const xata = getXataClient();

function createCard(record: any) {
  return (
    <SellBookCard
      key={record.id}
      postId={record.id}
      title={record.name}
      condition={record.condition}
      school={record.school}
      url={record.picture[0].url}
    />
  );
}

interface SellBooksInfoProps {
  email: string | null | undefined;
}

export default function SellBooksInfo(props: SellBooksInfoProps) {
  const [records, setRecords] = useState<any[]>([]);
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

      const data = await xata.db.Book.filter({
        user_id: dbUser?.id,
      }).getMany();

      setRecords(data);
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
          {records.map((record: any) => createCard(record))}
        </div>
      )}
      {isLoading === false && records.length === 0 && (
        <div className="mx-4">
          <NoResults page="soldBooks" />
        </div>
      )}
    </div>
  );
}
