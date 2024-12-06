"use client";

import { getXataClient } from "@/src/xata";
import { Separator } from "@/components/ui/separator";
import { Button } from "../ui/button";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AlertDialogue from "@/components/common/AlertDialogue";
import CustomeAlertDialogFunction from "@/components/custom/CustomAlertDialogFunction";

const xata = getXataClient();

export default function BoughtBookDetails(props: any) {
  const authors = props.authors;
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [status, setStatus] = useState<any>({ sold: false });
  const [delivered, setDelivered] = useState<any>({ delivered: false });

  const title = "Are you sure you want to cancel your order";
  const description =
    "If you cancel your order you will be refunded the complete amount of your transaction.";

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
    setLoading(true);

    await fetch("/api/cancelTransactionBuyer", {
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
    setLoading(false);

    router.push("/");
  };

  const cancel = () => {
    setOpen(false);
    router.push("/boughtBooks");
  };

  const serviceFee = (num: any) => {
    const fee = num * 0.15;
    return parseFloat(fee.toFixed(2));
  };
  const total = (num: any) => {
    const totalAmount = num + num * 0.15;
    return parseFloat(totalAmount.toFixed(2));
  };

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
    </div>
  );
}
