"use client";

import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
const xata = getXataClient();

export default async function Page({ params }: { params: { slug: string } }) {
  const record = await xata.db.Book.read(params.slug);
  const serviceFee = (num: any) => {
    const fee = num * 0.15;
    return parseFloat(fee.toFixed(2));
  };
  const total = (num: any) => {
    const totalAmount = num + num * 0.15;
    return parseFloat(totalAmount.toFixed(2));
  };
  return (
    <div>
      <Navbar />
      <div className="m-5 bg-gray-50">
        <h1 className="font-bold text-2xl">Payment</h1>
        <div className="flex">
          <div className="p-4 m-4 ring-1 ring-black rounded-lg max-w-1/2">
            <p className="font-bold text-lg">{record?.name}</p>
            <p className="font-md text-md">ISBN-{record?.isbn}</p>
            <p className="font-md text-md">{record?.school}</p>
            <Separator className="my-3" />
            <p className="font-bold text-lg">Book price: R{record?.price}.00</p>
            <p className="font-bold text-lg">
              Service Fee: R{serviceFee(record?.price)}
            </p>
            <p className="font-bold text-lg">Total: R{total(record?.price)}</p>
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
            <Button className="bg-green-600 hover:bg-green-400">
              Confirm and Pay
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
