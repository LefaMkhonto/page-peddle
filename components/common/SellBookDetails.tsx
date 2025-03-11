"use client";

import { getXataClient } from "@/src/xata";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { deliveryCodeSchema } from "@/validation/deliveryCode";
import { ChangePriceSchema } from "@/validation/changePrice";
import AlertDialogue from "@/components/common/AlertDialogue";
import CustomeAlertDialogContent from "@/components/custom/CustomAlertDialogContent";
import CustomeAlertDialogFunction from "../custom/CustomAlertDialogFunction";
import { useForm } from "react-hook-form";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeftCircle } from "lucide-react";

import { Info } from "lucide-react";
const xata = getXataClient();

interface SellBookDetailsProps {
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

export default function SellBookDetails(props: SellBookDetailsProps) {
  const authors = props.authors;
  const [status, setStatus] = useState<any>({ sold: false });
  const [delivered, setDelivered] = useState<any>({ delivered: false });
  const [statusMessage, setstatusMessage] = useState("Still on market");
  const [redTitle, setRedTitle] = useState(
    "Are you sure you want to remove your book?"
  );
  const [redDescription, setRedDescription] = useState(
    "If so your book will be removed from the market"
  );
  const [redMessage, setRedMessage] = useState("Remove book");
  const [link, setLink] = useState("/");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [openCancel, setOpenCancel] = useState(false);
  const [loadingCancel, setLoadingCancel] = useState(true);

  useEffect(() => {
    async function setInfo() {
      try {
        setStatus(props.sold);
        setDelivered(props.delivered);
      } catch (error) {
        console.error("Error fetching records:", error);
      }
    }
    setInfo();
  }, [props.sold, props.delivered]);

  useEffect(() => {
    async function setInfo() {
      try {
        if (status === true && delivered === false) {
          setRedMessage("Cancel transaction");
          setRedTitle("Are you sure want to cancel the order of your book");
          setRedDescription(
            "The transaction funds will be refunded to the customer."
          );
          setstatusMessage("Awaiting delivery");
        } else if (status === true && delivered === true) {
          setstatusMessage("Transaction complete");
          setRedMessage("");
          // change to say that the book has been sold
        }
      } catch (error) {
        console.error("Error setting the title", error);
      }
    }
    setInfo();
  }, [status, delivered]);

  const handleClickRed = async () => {
    setOpenCancel(true);
    setLoadingCancel(false);
  };

  const confirm = async () => {
    setLoadingCancel(true);

    if (status === false && delivered === false) {
      if (props.postId != undefined) {
        const remove = await xata.db.Book.delete(props.postId);
      }
      await fetch("/api/removeBook", {
        method: "POST",
        body: JSON.stringify({
          sellerName: props.sellerName,
          imagesrc: props.imageSrc,
          email: props.sellerEmail,
          Isbn: props.isbn,
          school: props.school,
          title: props.name,
        }),
      });
    } else if (status === true && delivered === false) {
      await fetch("/api/cancelTransactionBuyer", {
        //update to right email
        method: "POST",
        body: JSON.stringify({
          buyerName: props.userName,
          orderNumber: props.orderNumber,
          imagesrc: props.imageSrc,
          email: props.userEmail,
          Isbn: props.isbn,
          school: props.school,
          title: props.name,
        }),
      });

      await fetch("/api/cancelTransactionSeller", {
        //update to right email
        method: "POST",
        body: JSON.stringify({
          sellerName: props.sellerName,
          imagesrc: props.imageSrc,
          email: props.sellerEmail,
          Isbn: props.isbn,
          school: props.school,
          title: props.name,
        }),
      });
      if (props.postId != undefined) {
        const update = await xata.db.Book.update(props.postId, {
          sold: false,
        });
      }
      if (props.orderId != undefined) {
        const deleteOrder = await xata.db.orders.delete(props.orderId);
      }
    }
    router.push("/");
    setLoadingCancel(false);
  };

  const cancel = () => {
    setOpenCancel(false);
  };

  const router = useRouter();

  const deliveryCodeForm = useForm<z.infer<typeof deliveryCodeSchema>>({
    defaultValues: {
      Code: "",
    },
    resolver: zodResolver(deliveryCodeSchema),
  });
  const changePriceForm = useForm<z.infer<typeof ChangePriceSchema>>({
    defaultValues: {
      Price: "",
    },
    resolver: zodResolver(ChangePriceSchema),
  });

  async function changePrice(values: z.infer<typeof ChangePriceSchema>) {
    if (props.postId != undefined) {
      const priceChange = await xata.db.Book.update(props.postId, {
        price: parseFloat(values.Price),
      });
      window.location.reload();
    }
  }

  async function submitCode(values: z.infer<typeof deliveryCodeSchema>) {
    const order = await xata.db.orders
      .filter({
        book_id: props.postId,
      })
      .getFirst();

    const seller = await xata.db.nextauth_users
      .filter({
        email: props.sellerEmail,
      })
      .getFirst();

    if (order?.orderNumber === values.Code) {
      setOpen(true);
      if (props.postId != undefined) {
        const update = await xata.db.Book.update(props.postId, {
          delivered: true,
        });
        if (seller) {
          const updateSales = await xata.db.nextauth_users.update(seller?.id, {
            number_of_sales: seller?.number_of_sales + 1,
          });
        }
      }
      await fetch("/api/deliveredBook", {
        method: "POST",
        body: JSON.stringify({
          buyerName: props.userName,
          orderNumber: order?.orderNumber,
          imagesrc: props.imageSrc,
          email: props.userEmail, // need to test this out when I get time.
          Isbn: props.isbn,
          school: props.school,
          sellerName: props.sellerName,
          title: props.name,
          bookID: props.postId,
        }),
      });
      await fetch("/api/soldBook", {
        method: "POST",
        body: JSON.stringify({
          buyerName: props.userName,
          orderNumber: order?.orderNumber,
          imagesrc: props.imageSrc,
          email: props.sellerEmail, // need to test this out when I get time.
          Isbn: props.isbn,
          school: props.school,
          sellerName: props.sellerName,
          title: props.name,
          bookID: props.postId,
        }),
      });
      setLoading(false);
    } else {
      deliveryCodeForm.setError("Code", {
        type: "manual",
        message: "Incorrrect order number",
      });
    }
  }

  return (
    <div className="my-6 sm:my-12 flex flex-col items-center bg-white">
      <div className="flex items-center gap-4 max-w-[700px] w-full px-4">
        <Link href={"/uploaded-books"}>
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
            <p className="font-bold text-md">{statusMessage}</p>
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
            <p className="font-bold text-lg mb-2">R{props.price}.00</p>
            <Popover>
              <PopoverTrigger asChild>
                {status === true && delivered === false && (
                  <Button className="bg-green-600 hover:bg-green-400 text-base font-black mb-2">
                    Confirm delivery
                  </Button>
                )}
              </PopoverTrigger>
              <PopoverContent className="w-80 gap-3">
                <Form {...deliveryCodeForm}>
                  <form
                    onSubmit={deliveryCodeForm.handleSubmit(submitCode)}
                    className="space-y-4"
                  >
                    <FormLabel>Delivery code</FormLabel>
                    <FormField
                      control={deliveryCodeForm.control}
                      name="Code"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input placeholder="delivery code" {...field} />
                          </FormControl>
                          <FormDescription>
                            Type in your delivery code.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button className="bg-green-600 hover:bg-green-400 ">
                      Submit
                    </Button>
                  </form>
                </Form>
              </PopoverContent>
            </Popover>
            <Popover>
              <PopoverTrigger asChild>
                {status === false && delivered === false && (
                  <Button className="bg-green-600 hover:bg-green-400 text-base font-black mb-2">
                    Change price
                  </Button>
                )}
              </PopoverTrigger>
              <PopoverContent className="w-80 gap-3">
                <Form {...changePriceForm}>
                  <form
                    onSubmit={changePriceForm.handleSubmit(changePrice)}
                    className="space-y-4"
                  >
                    <FormLabel>New Price</FormLabel>
                    <FormField
                      control={changePriceForm.control}
                      name="Price"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className="flex space-x-2 items-center">
                              <h1 className="text-bold text-md">R</h1>
                              <Input placeholder="100" {...field} />
                            </div>
                          </FormControl>
                          <FormDescription>
                            Type in the new price you want to charge for your
                            book.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button className="bg-green-600 hover:bg-green-400 ">
                      Submit
                    </Button>
                  </form>
                </Form>
              </PopoverContent>
            </Popover>
            {status === false && delivered === false && (
              <Button
                className="bg-red-600 hover:bg-red-400 justify-items-start mb-2"
                onClick={handleClickRed}
              >
                <p className="text-base font-black">{redMessage}</p>
              </Button>
            )}
            {status === true && delivered === false && (
              <Button
                className="bg-red-600 hover:bg-red-400 justify-items-start"
                onClick={handleClickRed}
              >
                <p className="text-base font-black">{redMessage}</p>
              </Button>
            )}
          </div>
        </div>
        <div className="mx-4 space-y-3 mb-4">
          <h1 className="font-bold text-2xl">About the book</h1>
          {authors && authors.length > 0 && (
            <p className="font-bold text-md">
              Author:{" "}
              <span className="font-normal text-gray-700">
                {authors.join(", ")}
              </span>
            </p>
          )}
          <p className="font-bold text-md">
            ISBN:{" "}
            <span className="font-normal text-gray-700">{props.isbn}</span>
          </p>
          <p className="font-bold text-md">
            Description:{" "}
            <span className="font-normal text-gray-700">
              {props.description}
            </span>
          </p>
        </div>

        <div className="mx-4 space-y-3">
          <Separator className=" bg-black" />
          <h1 className="font-bold text-2xl">Just some safety</h1>
          <p className="font-bold text-md">
            Pleade read our{" "}
            <Link href={"/safety-precautions"} className="underline">
              safety guidelines
            </Link>{" "}
            for your safety, before selling the the book{" "}
          </p>
        </div>
      </div>
      <AlertDialogue open={open} loading={loading}>
        <CustomeAlertDialogContent
          title="Your book has been delivered" //dynamically render information based on whether the customer
          description="Thank you for using PagePeddle to sell your book."
        />
      </AlertDialogue>
      <AlertDialogue open={openCancel} loading={loadingCancel}>
        <CustomeAlertDialogFunction
          title={redTitle} //information of the user sent via email and also pops up in the orders page.
          description={redDescription}
          confirm={confirm}
          cancel={cancel}
          green="Confirm cancellation"
          red="Cancel"
        />
      </AlertDialogue>
    </div>
  );
}
