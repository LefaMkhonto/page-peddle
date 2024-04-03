"use client";

import { Button } from "../ui/button";
import Image from "next/image";
import { getXataClient } from "@/src/xata";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
const xata = getXataClient();

export default function BoughtBookCard(props: any) {
  const router = useRouter();
  const [status, setStatus] = useState<any>({ sold: false });
  const [delivered, setDelivered] = useState<any>({ delivered: false });
  const [statusMessage, setstatusMessage] = useState("Awaiting delivery");
  const [redMessage, setRedMessage] = useState("Cancel transaction");
  const [greenMessage, setgreenMessage] = useState("Book Information");
  useEffect(() => {
    async function fetchData() {
      try {
        const bookInfo = await xata.db.Book.read(props.postId);
        setStatus(bookInfo?.sold);
        setDelivered(bookInfo?.delivered);

        if (status === true && delivered === true) {
          setstatusMessage("Delivered");
          setRedMessage("");
          setgreenMessage("Transactions details");
        }
      } catch (error) {
        console.error("Error fetching records:", error);
      }
    }
    fetchData();
  });

  const handleClickGreen = () => {
    router.push("/boughtBooks" + "/" + props.postId);
  };
  const handleClickRed = async () => {
    if (status === true && delivered === false) {
      const update = await xata.db.Book.update(props.postID, {
        // add an alert dialogue for the confirmation of the of cancelling of the transaction
        sold: false,
      });
    }
  };
  return (
    <div className="flex flex-col p-4 ring-1 ring-black max-w-[300px] rounded-md">
      <div className=" flex flex-col justify-items-center items-center">
        <Image
          src={props.url}
          width={260}
          height={200}
          alt="Book display picture"
          className="rounded-md"
        ></Image>
      </div>
      <h1 className="text-lg font-black">{props.title}</h1>
      <p className="text-sm ">ISBN-{props.Isbn}</p>
      <p className="text-sm ">{props.school}</p>
      <p className="text-sm font-bold">{statusMessage}</p>
      <Button
        className="bg-green-600 hover:bg-green-400 justify-items-start"
        onClick={handleClickGreen}
      >
        <p className="text-base font-black">{greenMessage}</p>
      </Button>
      {status === true && delivered === false && (
        <Button
          className="bg-red-600 hover:bg-red-400 justify-items-start"
          onClick={handleClickRed}
        >
          <p className="text-base font-black">{redMessage}</p>
        </Button>
      )}
    </div>
  );
}
