"use client";

import { getXataClient } from "@/src/xata";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AlertDialogue from "@/components/common/AlertDialogue";
import CustomeAlertDialogContent from "@/components/custom/CustomAlertDialogContent";
import gen from "@codedipper/random-code";

const xata = getXataClient();

export default function BookInformation(props: any) {
  const authors = props.authors;
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("Thank you for buying the book");
  const [description, setDescription] = useState(
    "Please discuss delivery with the seller and the transaction will be completed."
  );
  const router = useRouter();
  const serviceFee = (num: any) => {
    const fee = num * 0.15;
    return parseFloat(fee.toFixed(2));
  };
  const total = (num: any) => {
    const totalAmount = num + num * 0.15;
    return parseFloat(totalAmount.toFixed(2));
  };

  async function handleSubmit() {
    setOpen(true);

    let date = new Date();
    date.setDate(date.getDate() + 7);

    const OrderNumber = gen();

    const users = await xata.db.Book.filter({
      user_id: props.userID,
      id: props.bookID,
    }).getMany();

    if (users.length != 0) {
      setDescription(
        "Please order from a book that you did not upload onto PagePeddle"
      );
      setTitle("You cannot order a book you've uploaded.");
    } else {
      const createOrder = xata.db.orders.create({
        user_id: props.userID,
        book_id: props.bookID,
        orderNumber: OrderNumber,
        cancelDate: date,
      });
      await fetch("/api/orderBook", {
        method: "POST",
        body: JSON.stringify({
          buyerName: props.userName,
          orderNumber: OrderNumber,
          imagesrc: props.imageSrc,
          email: props.userEmail,
          Isbn: props.isbn,
          school: props.school,
          sellerName: props.sellerName,
          sellerEmail: props.sellerEmail,
          title: props.name,
        }),
      });
      await fetch("/api/orderedBook", {
        method: "POST",
        body: JSON.stringify({
          buyerName: props.userName, //use name of the seller
          buyerEmail: props.userEmail, //use email of the seller
          imagesrc: props.imageSrc,
          email: props.sellerEmail,
          Isbn: props.isbn,
          school: props.school,
          merchantName: props.sellerName,
          title: props.name,
        }),
      });
      const update = xata.db.Book.update(props.bookID, {
        sold: true,
      });
    }
    setLoading(false);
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
          <Button
            className="bg-green-600 hover:bg-green-400"
            onClick={handleSubmit}
          >
            Confirm and Pay
          </Button>
        </div>
      </div>
      <AlertDialogue open={open} loading={loading}>
        <CustomeAlertDialogContent
          title={title} //information of the user sent via email and also pops up in the orders page.
          description={description}
        />
      </AlertDialogue>
    </div>
  );
}
