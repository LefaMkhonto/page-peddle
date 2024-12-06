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
import AlertDialogue from "@/components/common/AlertDialogue";
import CustomeAlertDialogContent from "@/components/custom/CustomAlertDialogContent";
import CustomeAlertDialogFunction from "../custom/CustomAlertDialogFunction";
import { useForm } from "react-hook-form";
import { Description } from "@radix-ui/react-dialog";
const xata = getXataClient();

export default function SellBookDetails(props: any) {
  const authors = props.authors;
  const [status, setStatus] = useState<any>({ sold: false });
  const [delivered, setDelivered] = useState<any>({ delivered: false });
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
        } else if (status === true && delivered === true) {
          setRedMessage("");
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
      const remove = await xata.db.Book.delete(props.postId);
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
      const update = await xata.db.Book.update(props.postId, {
        sold: false,
      });
      const deleteOrder = await xata.db.orders.delete(props.orderId);
    }
    router.push("/");
    setLoadingCancel(false);
  };

  const cancel = () => {
    setOpenCancel(false);
  };

  const router = useRouter();

  const form = useForm<z.infer<typeof deliveryCodeSchema>>({
    defaultValues: {
      Code: "",
    },
    resolver: zodResolver(deliveryCodeSchema),
  });

  const serviceFee = (num: any) => {
    const fee = num * 0.15;
    return parseFloat(fee.toFixed(2));
  };
  const total = (num: any) => {
    const totalAmount = num + num * 0.15;
    return parseFloat(totalAmount.toFixed(2));
  };
  async function onSubmit(values: z.infer<typeof deliveryCodeSchema>) {
    const order = await xata.db.orders
      .filter({
        book_id: props.postId,
      })
      .getFirst();

    if (order?.orderNumber === values.Code) {
      setOpen(true);
      const update = await xata.db.Book.update(props.postId, {
        delivered: true,
      });
      await fetch("/api/deliveredBook", {
        method: "POST",
        body: JSON.stringify({
          buyerName: props.userName,
          orderNumber: order?.orderNumber,
          imagesrc: props.imageSrc,
          email: [props.userEmail, props.sellerEmail], // need to test this out when I get time.
          Isbn: props.isbn,
          school: props.school,
          sellerName: props.sellerName,
          sellerEmail: props.sellerEmail,
          title: props.name,
        }),
      });
      setLoading(false);
    } else {
      form.setError("Code", {
        type: "manual",
        message: "Incorrrect order number",
      });
    }
  }

  return (
    <div className="m-5 bg-gray-50">
      <h1 className="font-bold text-2xl">Payment</h1>
      <div className="flex">
        <div className="p-4 m-4 ring-1 ring-black rounded-lg max-w-1/2">
          <p className="font-bold text-lg">{props.name}</p>
          {authors.map((author: any, index: number) => (
            <p key={index} className="font-bold text-lg">
              {author}
            </p>
          ))}
          <p className="font-md text-md">ISBN-{props.isbn}</p>
          <p className="font-md text-md">{props.school}</p>
          <p className="font-md text-md">Condition- {props.condition}</p>
          <p className="font-md text-md">{props.description}</p>
          <Separator className="my-3" />
          <p className="font-bold text-lg">Book price: R{props.price}.00</p>
          <p className="font-bold text-lg">
            Service Fee: R{serviceFee(props.price)}
          </p>
          <p className="font-bold text-lg">Total: R{total(props.price)}</p>
        </div>
        <div className="max-w-[500px]">
          <h1 className="text-lg">Please Read</h1>
          <p>
            Sed ut perspiciatis unde omnis iste natus error sit voluptatem
            accusantium doloremque laudantium, totam rem aperiam, eaque ipsa
            quae ab illo inventore veritatis et quasi architecto beatae vitae
            dicta sunt explicabo. Nemo enim ipsam voluptatem quia voluptas sit
            aspernatur aut odit aut fugit, sed quia consequuntur magni dolores
            eos qui ratione
          </p>
          <Popover>
            <PopoverTrigger asChild>
              {status === true && delivered === false && (
                <Button className="bg-green-600 hover:bg-green-400 ">
                  Confirm delivery
                </Button>
              )}
            </PopoverTrigger>
            <PopoverContent className="w-80 gap-3">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormLabel>Delivery code</FormLabel>
                  <FormField
                    control={form.control}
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
                  <Button>Submit</Button>
                </form>
              </Form>
            </PopoverContent>
          </Popover>
        </div>
        {status === false && delivered === false && (
          <Button
            className="bg-red-600 hover:bg-red-400 justify-items-start"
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
      <AlertDialogue open={open} loading={loading}>
        <CustomeAlertDialogContent
          title="Your book has been delivered" //dynamically render information based on whether the customer
          description="Thank you for using PagePeddle to sell your book."
          link={link}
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
