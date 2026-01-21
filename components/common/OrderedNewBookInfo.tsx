"use client";

import { useEffect, useState } from "react";
import { SkeletonCard } from "../custom/CustomSkeleton";
import NoResults from "./NoResults";
import Link from "next/link";
import { Button } from "../ui/button";

interface BoughtBooksInfoProps {
  userID: string | null | undefined;
}

export default function OrderedNewBooksInfo(props: BoughtBooksInfoProps) {
  const [records, setRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!props.userID) return;
    fetchData();
  });

  async function fetchData() {
    try {
      const orderRes = await fetch(
        `/api/database/orders/getNewBooksOrdersByUserId?userId=${props.userID}`,
      );
      const orderData = await orderRes.json();
      if (orderData.success != true) {
        console.error("Error:", orderData.error);
      }
      const data = orderData.data;

      setRecords(data);
    } catch (error) {
      console.error("Error fetching records:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center">
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-white w-full p-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      )}

      {!isLoading && records.length > 0 && (
        <div className="w-full bg-white p-4 sm:p-8">
          <div className="max-w-7xl mx-auto space-y-4">
            {records.map((order: any) => {
              const isCancelled = order.cancelled;
              const isEnroute = order.recieved && order.delivery;
              const isSoonDelivered = order.recieved && !order.delivery;

              let statusText = "Receiving stock from supplier";
              let statusColor = "bg-yellow-100 text-yellow-800";

              if (isCancelled) {
                statusText = "Cancelled";
                statusColor = "bg-red-100 text-red-800";
              } else if (isEnroute) {
                statusText = "Enroute";
                statusColor = "bg-blue-100 text-blue-800";
              } else if (isSoonDelivered) {
                statusText = "Soon to be delivered";
                statusColor = "bg-green-100 text-green-800";
              }

              return (
                <div
                  key={order.id}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow ring-1 ring-black"
                >
                  <div className="flex flex-col sm:flex-row gap-6">
                    <div className="flex gap-3 flex-wrap">
                      {order.books &&
                        order.books
                          .slice(0, 4)
                          .map((book: any, idx: number) => (
                            <img
                              key={`${order.id}-${idx}`}
                              src={book.pictureUrls}
                              alt={book.name}
                              className="w-20 h-28 object-cover rounded"
                            />
                          ))}
                    </div>

                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            Order #{order.id.slice(0, 8)}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold flex items-center justify-center ${statusColor}`}
                        >
                          {statusText}
                        </span>
                      </div>

                      <p className="text-gray-700 text-sm mb-4">
                        {order.newBookIds?.length || 0} book
                        {order.newBookIds?.length !== 1 ? "s" : ""} ordered
                      </p>

                      <Link
                        href={`/ordered-new-books/${order.id}`}
                        className="w-full"
                      >
                        <Button className="w-full bg-green-600 hover:bg-green-400 text-base font-black text-white">
                          Order Information
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!isLoading && records.length === 0 && (
        <div className="mx-4">
          <NoResults page="boughtBooks" />
        </div>
      )}
    </div>
  );
}
