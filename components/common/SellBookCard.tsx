"use client";

import { Button } from "../ui/button";
import Image from "next/image";
import { getXataClient } from "@/src/xata";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface SellBookCardProps {
  postId: string;
  url: string;
  title: string;
  condition: string;
  school: string;
}

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export default function SellBookCard(props: SellBookCardProps) {
  const router = useRouter();

  const [status, setStatus] = useState<any>({ sold: false });
  const [delivered, setDelivered] = useState<any>({ delivered: false });
  const [statusMessage, setstatusMessage] = useState("Still on market");
  const [greenMessage, setgreenMessage] = useState("Book Information");
  useEffect(() => {
    async function fetchData() {
      try {
        const userRes = await fetch(
          `${baseUrl}/api/database/book/getBookById?bookId=${props.postId}`
        );
        const bookData = await userRes.json();
        if (bookData.success != true) {
          console.error("Error:", bookData.error);
        }
        const bookInfo = bookData.data;

        setStatus(bookInfo?.sold);
        setDelivered(bookInfo?.delivered);

        if (bookInfo?.sold === true && bookInfo?.delivered === false) {
          setstatusMessage("Awaiting delivery");
          // setRedMessage("Cancel transaction");
          setgreenMessage("Confirm delivery");
        } else if (bookInfo?.sold === true && bookInfo?.delivered === true) {
          setstatusMessage("Transaction complete");
          // setRedMessage("");
          setgreenMessage("Transaction details");
        }
      } catch (error) {
        console.error("Error fetching records:", error);
      }
    }
    fetchData();
  });

  const handleClickGreen = () => {
    router.push("/uploaded-books" + "/" + props.postId);
  };
  return (
    <div className="flex flex-col p-4 ring-1 ring-black max-w-[300px] rounded-md gap-y-2">
      <div className=" flex flex-col justify-items-center items-center">
        <Image
          src={props.url}
          width={260}
          height={200}
          alt="Book display picture"
          className="rounded-md"
        ></Image>
      </div>
      <h1 className="text-lg font-black line-clamp-1 overflow-hidden text-ellipsis">
        {props.title}
      </h1>
      <p className="text-sm ">{props.school}</p>
      <p className="text-sm ">Condition- {props.condition}</p>
      <p className="text-sm font-bold">{statusMessage}</p>
      <Button
        className="bg-green-600 hover:bg-green-400 justify-items-start"
        onClick={handleClickGreen}
      >
        <p className="text-base font-black">{greenMessage}</p>
      </Button>
    </div>
  );
}
