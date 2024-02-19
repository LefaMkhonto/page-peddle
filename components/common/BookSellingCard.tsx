"use client";

import { Button } from "../ui/button";
import { getXataClient } from "@/src/xata";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
const xata = getXataClient();

export default function BookSellingCard(props: any) {
  const router = useRouter();
  const [status, setStatus] = useState<any>({ sold: false }); // Set initial state
  const [delivered, setDelivered] = useState<any>({ delivered: false }); // Set initial state
  const [statusMessage, setstatusMessage] = useState("Still on market");
  const [redMessage, setRedMessage] = useState("Remove book");
  const [greenMessage, setgreenMessage] = useState("Book Information");
  useEffect(() => {
    async function fetchData() {
      try {
        const status = await xata.db.Book.read(props.postId);
        const delivered = await xata.db.Book.read(props.postId);
        setStatus(status);
        setDelivered(delivered);
      } catch (error) {
        console.error("Error fetching records:", error);
      }
    }
    fetchData();
  });

  if (status?.sold === true && delivered?.delivered === false) {
    setstatusMessage("Awaiting delivery");
    setRedMessage("Cancel transaction");
    setgreenMessage("Confirm delivery");
  } else if (status?.sold === true && delivered?.delivered === true) {
    setstatusMessage("Transaction complete");
    setRedMessage("");
    setgreenMessage("Transaction details");
  }
  const handleClickGreen = () => {
    router.push(props.postId);
  };
  const handleClickRed = () => {};

  return (
    <div className="flex flex-col p-4 ring-1 ring-black max-w-[300px] rounded-md">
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
      <Button
        className="bg-red-600 hover:bg-red-400 justify-items-start"
        onClick={handleClickRed}
      >
        <p className="text-base font-black">{redMessage}</p>
      </Button>
    </div>
  );
}
