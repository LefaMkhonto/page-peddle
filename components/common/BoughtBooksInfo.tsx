"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard } from "@/components/common/PostCard";
import Navbar from "@/components/common/Navbar";
import { record } from "zod";
import BoughtBookCard from "./BoughtBookCard";
import { SkeletonCard } from "../custom/CustomSkeleton";
import NoResults from "./NoResults";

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
const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export default function BoughtBooksInfo(props: BoughtBooksInfoProps) {
  const [records, setRecords] = useState<any[]>([]);
  const [bookRecords, setBookRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  });

  async function fetchData() {
    try {
      const userRes = await fetch(
        `${baseUrl}/api/database/user/getUserByEmail?email=${props.email}`
      );
      const userData = await userRes.json();
      if (userData.success != true) {
        console.error("Error:", userData.error);
      }
      const dbUser = userData.data;

      const orderRes = await fetch(
        `${baseUrl}/api/database/orders/getOrdersByUserId?userId=${dbUser?.id}`
      );
      const orderData = await orderRes.json();
      if (orderData.success != true) {
        console.error("Error:", orderData.error);
      }
      const data = orderData.data;

      setRecords(data);
      setBookRecords(data);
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
