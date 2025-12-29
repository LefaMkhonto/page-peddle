"use client";

import { getXataClient } from "@/src/xata";
import { Separator } from "@/components/ui/separator";
import { Button } from "../ui/button";
import { startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AlertDialogue from "@/components/common/AlertDialogue";
import Image from "next/image";
import CustomeAlertDialogFunction from "@/components/custom/CustomAlertDialogFunction";
import Link from "next/link";
import { ChevronLeftCircle, Info } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cancelTransactionBook } from "@/actions/cancel-transaction";
import CustomAlertDialogNoButton from "../custom/customAlertDialogNoButton";

interface BoughtBookDetailsProps {
  userID: string | null;
  name: string | null | undefined;
  imageSrc: string | null | undefined;
  isbn: number | null | undefined;
  school: string | null | undefined;
  price: number | null | undefined;
  userName: string | null | undefined;
  userEmail: string | null | undefined;
  sellerName: string | null | undefined;
  sellerEmail: string | null | undefined;
  authors: string[] | null | undefined;
  description: string | null | undefined;
  condition: string | null | undefined;
  postId: string | undefined;
  sold: boolean | null | undefined;
  delivered: boolean | null | undefined;
  orderId: string | undefined;
  orderNumber: string | null | undefined;
}

export default function BoughtBookDetails(props: BoughtBookDetailsProps) {
  const authors = props.authors;
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [loadingDone, setLoadingDone] = useState(true);
  const [openDone, setOpenDone] = useState(false);

  const [status, setStatus] = useState<any>({ sold: false });
  const [delivered, setDelivered] = useState<any>({ delivered: false });

  const [title, setTitle] = useState(
    "Are you sure you want to cancel your order"
  );
  const [description, setDescription] = useState(
    "If you cancel your order, the book you ordered will be returned on the market."
  );

  const transactionFee = 11.5;

  const serviceFee = props.price
    ? Number(Number(props.price * 0.1).toFixed(2))
    : null;

  if (serviceFee == null) {
    throw new Error("Price is null");
  }

  const total = props.price
    ? Number((Number(props.price) + serviceFee + transactionFee).toFixed(2))
    : null;

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch data and update status and delivered state
        setStatus(props.sold);
        setDelivered(props.delivered);
      } catch (error) {
        console.error("Error fetching records:", error);
      }
    }
    fetchData();
  }, [props.sold, props.delivered]);

  const handleClickRed = async () => {
    if (status === true && delivered === false) {
      setOpen(true);
      setLoading(false);
    }
  };

  const confirm = async () => {
    setOpenDone(true);
    setTitle("Order successfully cancelled.");
    setDescription("You will be refunded of the amount you paid for the book.");

    startTransition(async () => {
      cancelTransactionBook(
        props.orderNumber,
        props.sellerEmail,
        props.sellerName,
        props.userName,
        props.orderId,
        props.postId,
        props.imageSrc,
        props.userEmail,
        props.isbn,
        props.school,
        props.name
      ).then(async (data) => {
        if (data.success === true) {
          setLoadingDone(false);
          setTimeout(() => {
            router.push("/");
          }, 5000);
        } else {
          setTitle("Error");
          setDescription("An error occurred while cancelling the order.");
          setLoadingDone(false);
          setTimeout(() => {
            setOpenDone(false);
          }, 5000);
        }
      });
    });
  };

  const cancel = () => {
    setOpen(false);
    router.push("/boughtBooks");
  };

  return (
    <div className="my-6 sm:my-12 flex flex-col items-center bg-white">
      <div className="flex items-center gap-4 max-w-[700px] w-full px-4">
        <Link href={"/ordered-books"}>
          <div className="flex-shrink-0">
            <ChevronLeftCircle
              className="w-15 h-15"
              strokeWidth={2}
              absoluteStrokeWidth={true}
            />
          </div>
        </Link>
        <h1 className="text-3xl flex-grow font-extrabold">{props.name}</h1>
      </div>

      <div className="flex flex-col max-w-[800px]">
        <div className="flex flex-col sm:flex-row p-4 mlg:px-10 my-4 ring-1 ring-black rounded-lg mx-4 space-y-2 justify-between ">
          <div className="flex flex-col justify-items-center items-center">
            {props.imageSrc != undefined && (
              <Image
                src={props.imageSrc}
                width={260}
                height={200}
                alt="Book display picture"
                className="rounded-md min-w-[260]"
              ></Image>
            )}
          </div>
          <div className="flex flex-col justify-between">
            <p className="font-bold text-md">Posted by {props.sellerName}</p>
            <p className="font-md text-md">{props.school}</p>
            <div className="flex space-x-2">
              <p className="font-md text-md">Condition- {props.condition}</p>
              <Popover>
                <PopoverTrigger>
                  <Info color="#22c55e" />
                </PopoverTrigger>
                <PopoverContent className="ring-1 ring-black m-4">
                  <div className="space-y-2">
                    <h2 className="font-bold">Book Condition Guide</h2>
                    <div className="py-2">
                      <h3 className="font-md text-sm">Excellent</h3>
                      <p className="text-xs text-gray-700">
                        Practically fresh off the bookstore shelf! No tears, no
                        missing pages, and not a single scribble or highlighter
                        mark. It’s the unicorn of used books.
                      </p>
                    </div>
                    <div>
                      <h3 className="font-md text-sm"> Average</h3>
                      <p className="text-xs text-gray-700">
                        Been through a few study sessions, but still holding
                        strong! No major tears or missing pages, and just a
                        sprinkle of notes or highlights here and there. Ready
                        for another round of learning.
                      </p>
                    </div>
                    <div>
                      <h3 className="font-md text-sm">Acceptable</h3>
                      <p className="text-xs text-gray-700">
                        This book has seen some things—notes, highlights, and
                        maybe a few coffee stains—but all the pages are there
                        and readable. It’s well-loved and ready to share its
                        wisdom with you.
                      </p>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <Separator className="my-3 bg-black" />
            <p className="font-bold text-lg mb-2">R{total}</p>
            <Popover>
              <PopoverTrigger className="underline font-black">
                Price breakdown
              </PopoverTrigger>
              <PopoverContent className="ring-1 ring-black w-64">
                <div className="space-y-2">
                  <h2 className="font-bold text-lg mb-2">Price breakdown</h2>
                  <div className="flex justify-between">
                    <span>Book price</span>
                    <span>R{props.price}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Service fee (10%)</span>
                    <span>R{serviceFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Transaction fee (R10 + VAT)</span>
                    <span>R{transactionFee}</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span>R{total}</span>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            {status === true && delivered === false && (
              <Button
                className="bg-red-600 hover:bg-red-400 justify-items-start"
                onClick={handleClickRed}
              >
                <p className="text-base font-black">Cancel Transaction</p>
              </Button>
            )}
          </div>
        </div>
        <div className="">
          <h1 className="font-bold text-2xl">About the book</h1>
          {authors && authors.length > 0 && (
            <p className="font-bold text-md">
              Author:{" "}
              <span className="font-normal text-gray-700">
                {authors.join(", ")}
              </span>
            </p>
          )}
          <p className="font-bold text-md py-4">
            ISBN:{" "}
            <span className="font-normal text-gray-700">{props.isbn}</span>
          </p>
          <p className="font-bold text-md py-4">
            Description:{" "}
            <span className="font-normal text-gray-700">
              {props.description}
            </span>
          </p>
        </div>

        <div className="mx-4 space-y-3">
          <Separator className="my-3 bg-black" />
          <h1 className="font-bold text-2xl">Just some safety</h1>
          <p className="font-bold text-md">
            Pleade read our{" "}
            <Link href={"/safety-precautions"} className="underline">
              safety guidelines
            </Link>{" "}
            for your safety, before purchasing the book{" "}
          </p>
        </div>
      </div>
      <AlertDialogue open={open} loading={loading}>
        <CustomeAlertDialogFunction
          title={title} //information of the user sent via email and also pops up in the orders page.
          description={description}
          confirm={confirm}
          cancel={cancel}
          green="Confirm cancellation"
          red="Cancel"
        />
      </AlertDialogue>
      <AlertDialogue open={openDone} loading={loadingDone}>
        <CustomAlertDialogNoButton
          title={title} //information of the user sent via email and also pops up in the orders page.
          description={description}
        />
      </AlertDialogue>
    </div>
  );
}
