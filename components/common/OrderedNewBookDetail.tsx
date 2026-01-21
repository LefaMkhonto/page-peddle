"use client";

import { Separator } from "@/components/ui/separator";
import { Button } from "../ui/button";
import { startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AlertDialogue from "@/components/common/AlertDialogue";
import CustomeAlertDialogFunction from "@/components/custom/CustomAlertDialogFunction";
import Link from "next/link";
import { ChevronLeftCircle } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cancelTransactionNewBook } from "@/actions/cancel-new-book-transaction";
import CustomAlertDialogNoButton from "../custom/customAlertDialogNoButton";

interface OrderedNewBookProps {
  orderId: string | undefined;
}

interface OrderBook {
  id: string;
  isbn: number;
  name: string;
  price: string;
  pictureUrls: string;
}

interface OrderData {
  id: string;
  recieved: boolean;
  delivery: boolean;
  cancelled: boolean;
  books: OrderBook[];
  newBookIds: string[];
  street?: string;
  city?: string;
  town?: string;
  province?: string;
  postalCode?: string;
  deliveryLink?: string;
  deliveryFee?: number;
  estimatedTotalWeightKg?: number;
}

export default function OrderedNewBookDetails(props: OrderedNewBookProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [loadingDone, setLoadingDone] = useState(true);
  const [openDone, setOpenDone] = useState(false);
  const [orderData, setOrderData] = useState<OrderData | null>(null);

  const [title, setTitle] = useState(
    "Are you sure you want to cancel your order",
  );
  const [description, setDescription] = useState(
    "If you cancel your order, the book you ordered will be returned on the market and you will be refunded.",
  );

  useEffect(() => {
    async function fetchData() {
      try {
        const orderRes = await fetch(
          `/api/database/orders/getNewBookOrderByOrderId?orderId=${props.orderId}`,
        );
        const orderDataRes = await orderRes.json();
        if (orderDataRes.success) {
          setOrderData(orderDataRes.data);
        } else {
          console.error("Error:", orderDataRes.error);
        }
      } catch (error) {
        console.error("Error fetching records:", error);
      }
    }
    fetchData();
  }, [props.orderId]);

  const getQuantity = (bookId: string) => {
    return orderData?.newBookIds.filter((id) => id === bookId).length || 0;
  };

  const total =
    orderData?.books.reduce((sum, book) => {
      const qty = getQuantity(book.id);
      return sum + parseFloat(book.price) * qty;
    }, 0) || 0;

  const deliveryFee = Number(orderData?.deliveryFee || 0);
  const transactionFee = 11.5;
  const checkoutTotal = Number(
    (total + deliveryFee + transactionFee).toFixed(2),
  );

  const getStatusInfo = () => {
    const isCancelled = orderData?.cancelled;
    const isEnroute = orderData?.recieved && orderData?.delivery;
    const isSoonDelivered = orderData?.recieved && !orderData?.delivery;

    if (isCancelled) {
      return { text: "Cancelled", color: "bg-red-100 text-red-800" };
    } else if (isEnroute) {
      return { text: "Enroute", color: "bg-blue-100 text-blue-800" };
    } else if (isSoonDelivered) {
      return {
        text: "Soon to be delivered",
        color: "bg-green-100 text-green-800",
      };
    }
    return {
      text: "Receiving stock from supplier",
      color: "bg-yellow-100 text-yellow-800",
    };
  };

  const statusInfo = getStatusInfo();

  const handleClickCancel = () => {
    if (!orderData?.delivery) {
      setOpen(true);
      setLoading(false);
    }
  };

  const confirm = async () => {
    setOpenDone(true);
    setTitle("Order successfully cancelled.");
    setDescription("You will be refunded of the amount you paid for the book.");

    startTransition(async () => {
      cancelTransactionNewBook(props.orderId).then(async (data) => {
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
    router.push("/ordered-new-books");
  };

  if (!orderData) {
    return <div className="my-6 text-center">Loading order details...</div>;
  }

  return (
    <div className="my-6 sm:my-12 flex flex-col items-center bg-white">
      <div className="flex items-center gap-4 max-w-[700px] w-full px-4">
        <Link href={"/ordered-new-books"}>
          <div className="flex-shrink-0">
            <ChevronLeftCircle
              className="w-15 h-15"
              strokeWidth={2}
              absoluteStrokeWidth={true}
            />
          </div>
        </Link>
        <h1 className="text-3xl flex-grow font-extrabold">Order Details</h1>
      </div>

      <div className="flex flex-col max-w-[800px] w-full px-4">
        {/* Status Badge */}
        <div className="my-4">
          <span
            className={`px-3 py-1 rounded-full text-sm font-semibold ${statusInfo.color}`}
          >
            {statusInfo.text}
          </span>
        </div>

        {/* Books Display with Details */}
        <div className="flex flex-col gap-6 my-4">
          <h2 className="font-bold text-lg">Books in Order</h2>
          {orderData.books.map((book) => {
            const qty = getQuantity(book.id);
            const bookTotal = parseFloat(book.price) * qty;
            return (
              <div
                key={book.id}
                className="ring-1 ring-black rounded-lg p-4 flex gap-4"
              >
                <div className="flex-shrink-0">
                  <img
                    src={book.pictureUrls}
                    alt={book.name}
                    className="w-24 h-32 rounded-md object-cover"
                  />
                </div>
                <div className="flex-grow">
                  <p className="font-bold text-md">{book.name}</p>
                  <p className="text-sm text-gray-600 my-2">
                    ISBN: {book.isbn}
                  </p>
                  <p className="font-semibold text-sm my-2">Quantity: {qty}</p>
                  <p className="font-semibold text-sm">
                    Price per unit: R{parseFloat(book.price).toFixed(2)}
                  </p>
                  <Separator className="my-2 bg-gray-300" />
                  <p className="font-bold text-md">
                    Total: R{bookTotal.toFixed(2)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Delivery Address */}
        <div className="ring-1 ring-black rounded-lg p-4 my-4">
          <h2 className="font-bold text-lg mb-4">Delivery Address</h2>
          <div className="space-y-2">
            {orderData.street && <p>{orderData.street}</p>}
            {orderData.city && <p>{orderData.city}</p>}
            {orderData.town && <p>{orderData.town}</p>}
            {orderData.province && <p>{orderData.province}</p>}
            {orderData.postalCode && <p>Postal Code: {orderData.postalCode}</p>}
          </div>
        </div>

        {/* Track Order */}
        {orderData.deliveryLink && (
          <div className="my-4">
            <a
              href={orderData.deliveryLink}
              // target="_blank"
              // rel="noopener noreferrer"
            >
              <Button className="bg-blue-600 hover:bg-blue-500 w-full">
                <p className="text-base font-black">Track Order</p>
              </Button>
            </a>
          </div>
        )}

        {/* Price Breakdown */}
        <div className="ring-1 ring-black rounded-lg p-4 my-4">
          <h2 className="font-bold text-lg mb-4">Price Breakdown</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Books total</span>
              <span>R{total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery fee</span>
              <span>R{deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Transaction fee (R10 + VAT)</span>
              <span>R{transactionFee.toFixed(2)}</span>
            </div>
            <Separator className="my-2 bg-black" />
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>R{checkoutTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Cancel Button */}
        {!orderData.delivery && !orderData.cancelled && (
          <Button
            className="bg-red-600 hover:bg-red-400 w-full mt-4"
            onClick={handleClickCancel}
          >
            <p className="text-base font-black">Cancel Order</p>
          </Button>
        )}

        {/* Safety Guidelines */}
        <div className="mx-0 space-y-3 mt-6">
          <Separator className="bg-black" />
          <h2 className="font-bold text-lg">Safety Guidelines</h2>
          <p className="text-sm">
            Please read our{" "}
            <Link href={"/safety-precautions"} className="underline font-bold">
              safety guidelines
            </Link>{" "}
            for your safety.
          </p>
        </div>
      </div>

      {/* Dialogs */}
      <AlertDialogue open={open} loading={loading}>
        <CustomeAlertDialogFunction
          title={title}
          description={description}
          confirm={confirm}
          cancel={cancel}
          green="Confirm cancellation"
          red="Cancel"
        />
      </AlertDialogue>
      <AlertDialogue open={openDone} loading={loadingDone}>
        <CustomAlertDialogNoButton title={title} description={description} />
      </AlertDialogue>
    </div>
  );
}
