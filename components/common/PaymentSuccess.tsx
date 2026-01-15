"use client";

import { Metadata } from "next";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BeatLoader } from "react-spinners";
import { useSearchParams } from "next/navigation";
import { FormSuccess } from "@/components/custom/customFormSuccess";
import { FormError } from "@/components/custom/customFormError";
import { Suspense } from "react";
import { createOrder } from "@/actions/create-order";

export default function PaymentSuccess() {
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const searchParams = useSearchParams();

  const transactionId = searchParams?.get("transactionId");
  const onSubmit = useCallback(() => {
    if (success || error) return;

    if (!transactionId) {
      setError("Missing transactionId!");
    }

    console.log(transactionId);

    createOrder(transactionId)
      .then((data) => {
        if (
          "error" in data &&
          data.error === "Error getting the transaction details"
        ) {
          setError("error creating an order for your book");
          setSuccess(undefined);
        } else if (
          "error" in data &&
          data.error === "Error starting the delivery of the transaction"
        ) {
          setError("error creating an order for your book");
          setSuccess(undefined);
        } else if (
          "error" in data &&
          data.error === "Order already exists for this transaction."
        ) {
          setError("Order already exists for this transaction.");
          setSuccess(undefined);
        } else {
          setSuccess("successfully created an order for your book");
          setError(undefined);
        }
      })
      .catch(() => {
        setError("Something went wrong");
        setSuccess(undefined);
      });
  }, [transactionId, success, error]);

  useEffect(() => {
    onSubmit();
  }, [onSubmit]);
  return (
    <Suspense>
      <div className="flex items-center justify-center h-screen bg-white">
        <div className="flex flex-col rounded-xl p-4 ring-1 ring-black max-w-[500px] space-y-4">
          <p>Creating an order for your book</p>
          {!success && !error && <BeatLoader />}
          {error && <FormError message={error} />}
          {success && <FormSuccess message={success} />}
          <Button
            className="bg-green-600 text-white hover:bg-green-400"
            asChild
          >
            <Link href="/">Back to Home screen</Link>
          </Button>
        </div>
      </div>
    </Suspense>
  );
}
