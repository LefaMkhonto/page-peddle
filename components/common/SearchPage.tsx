"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard } from "@/components/common/PostCard";
import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
const xata = getXataClient();

function createCard(record: any) {
  return (
    <PostCard
      key={record.id}
      postId={record.id}
      title={record.name}
      Isbn={record.isbn}
      school={record.school_id.label}
      price={record.price}
      url={record.picture[0].url}
    />
  );
}

export default function SearchPage(props: any) {
  const searchParams = useSearchParams();

  const Isbn = searchParams?.get("isbn");
  const School = searchParams?.get("school");

  const [records, setRecords] = useState<any[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        if (Isbn === null || School === null || Isbn === undefined) {
          return <div>Invalid parameters</div>;
        }
        const parsedIsbn = parseFloat(Isbn);

        if (isNaN(parsedIsbn)) {
          return <div>Invalid ISBN</div>;
        }
        const school = await xata.db.Schools.filter({
          value: School,
        }).getFirst();
        //prevent showing books user is looking for if their own books
        const data = await xata.db.Book.filter({
          $not: { user_id: props.userID },
          isbn: parsedIsbn,
          school_id: school?.id,
          sold: false,
          delivered: false,
        }).getMany();

        setRecords(data);
      } catch (error) {
        console.error("Error fetching records:", error);
      }
    }
  }, [Isbn, School]);

  return (
    <div className="flex min-h-screen flex-col items-center">
      <Navbar />
      <div className="flex justify-between bg-gray-50 w-full p-4 ">
        {records.map((record) => createCard(record))}
      </div>
    </div>
  );
}
