"use client";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Link, Search } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SellBooks() {
  const router = useRouter();

  const handleClick = () => {
    router.push("/uploadBooks");
  };

  return (
    <div className="flex flex-col items-center w-1/2 max-w-1/2 p-12">
      <h1 className="text-3xl text-justify font-extrabold mb-4">Sell Books</h1>
      <div className="w-[400px] flex flex-col items-center">
        <p className="text-justify pb-4">
          Make some extra cash for the books that you don’t require anymore.
          Sell directly to other students who do require your book. Decide on
          the price of your book based on your percieved value and meet directly
          with your customer to complete the transaction.
        </p>
        <div className="flex justify-self-center">
          <Button
            className="rounded-sm bg-green-600 hover:bg-green-400  "
            onClick={handleClick}
          >
            Upload Book
          </Button>
        </div>
      </div>
    </div>
  );
}
