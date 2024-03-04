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
import { useRouter } from "next/navigation";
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
import { cn } from "@/lib/utils";
import { useForm } from "react-hook-form";
const xata = getXataClient();

export default function SellBookDetails(props: any) {
  const [status, setStatus] = useState<any>({ sold: false });
  const [delivered, setDelivered] = useState<any>({ delivered: false });
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const bookInfo = await xata.db.Book.read(props.postId);
        // console.log(bookInfo?.delivered);
        // console.log(bookInfo?.sold);
        setStatus(bookInfo?.sold);
        setDelivered(bookInfo?.delivered);
        console.log(status);
        console.log(delivered);
      } catch (error) {
        console.error("Error fetching records:", error);
      }
    }
    fetchData();
  });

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
    // need to create submit function
    setOpen(true);
    setLoading(false);
  }

  return (
    <div className="m-5 bg-gray-50">
      <h1 className="font-bold text-2xl">Payment</h1>
      <div className="flex">
        <div className="p-4 m-4 ring-1 ring-black rounded-lg max-w-1/2">
          <p className="font-bold text-lg">{props.name}</p>
          <p className="font-md text-md">ISBN-{props.isbn}</p>
          <p className="font-md text-md">{props.school}</p>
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
      </div>
      <AlertDialogue open={open} loading={loading}>
        <CustomeAlertDialogContent
          title="Your transaction is complete" //dynamically render information based on weather the customer
          description="Thank you for using PagePeddle to sell your book."
        />
      </AlertDialogue>
    </div>
  );
}
