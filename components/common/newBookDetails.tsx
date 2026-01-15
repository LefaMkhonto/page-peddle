"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeftCircle, ShoppingCart } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { addToCart } from "@/actions/add-to-cart";
import Link from "next/link";
import Image from "next/image";
import { FormSuccess } from "../custom/customFormSuccess";
import { FormError } from "../custom/customFormError";

interface BookInformationProps {
  bookID: string | null;
  userID: string | null;
  name: string | null;
  imageSrc: string | null | undefined;
  isbn: number | null | undefined;
  price: number | null | undefined;
  authors: string[] | null | undefined;
  description: string | null | undefined;
  search: string | null | undefined;
}

export default function NewBookInformation(props: BookInformationProps) {
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!props.bookID || !props.userID) {
      setError("Missing required information");
      return;
    }

    setSuccess(null);
    setError(null);

    startTransition(async () => {
      try {
        const data = await addToCart(props.bookID!, props.userID!);
        if (data?.success) {
          setSuccess("Book added to cart successfully!");
        } else {
          setError(data?.error || "Failed to add book to cart");
        }
      } catch (err) {
        setError("An error occurred while adding to cart");
      }
    });
  };

  return (
    <div className="min-h-screen  bg-white">
      <div className="max-w-4xl mx-auto px-4 py-6 sm:py-12">
        {/* Header Navigation */}
        <div className="flex items-center gap-4 mb-8">
          <Link href={"/new-book-search?search=" + (props.search || "")}>
            <ChevronLeftCircle
              className="w-8 h-8 hover:opacity-70 transition-opacity cursor-pointer"
              strokeWidth={2}
            />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex-grow">
            {props.name}
          </h1>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-4">
            <FormSuccess message={success} />
          </div>
        )}
        {error && (
          <div className="mb-4">
            <FormError message={error} />
          </div>
        )}

        {/* Book Details Card */}
        <div className="bg-white rounded-lg shadow-sm ring-1 ring-gray-200 overflow-hidden mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 p-6">
            {/* Book Image */}
            <div className="sm:col-span-2 flex justify-center">
              {props.imageSrc ? (
                <img
                  src={props.imageSrc}
                  alt={props.name || "Book cover"}
                  className="rounded-lg object-cover shadow-md w-full max-w-xs"
                />
              ) : (
                <div className="w-full max-w-xs h-80 bg-gray-200 rounded-lg flex items-center justify-center">
                  <span className="text-gray-400">No image available</span>
                </div>
              )}
            </div>

            {/* Book Information & Purchase */}
            <div className="sm:col-span-3 flex flex-col justify-between">
              <div className="space-y-4">
                {/* Price */}
                <div>
                  <p className="text-sm text-gray-600 font-medium">Price</p>
                  <p className="text-3xl sm:text-4xl font-bold text-green-600">
                    {props.price
                      ? `R${Number(props.price).toFixed(2)}`
                      : "Price not available"}
                  </p>
                </div>

                <Separator className="bg-gray-200" />

                {/* Authors */}
                {props.authors && props.authors.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-600 font-medium mb-1">
                      Author
                    </p>
                    <p className="text-gray-900">{props.authors.join(", ")}</p>
                  </div>
                )}

                {/* ISBN */}
                {props.isbn && (
                  <div>
                    <p className="text-sm text-gray-600 font-medium mb-1">
                      ISBN
                    </p>
                    <p className="text-gray-900">{props.isbn}</p>
                  </div>
                )}
              </div>

              {/* Add to Cart Button */}
              <Button
                onClick={handleSubmit}
                disabled={isPending || !props.bookID || !props.userID}
                className="mt-6 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                {isPending ? "Adding..." : "Add to Cart"}
              </Button>
            </div>
          </div>
        </div>

        {/* Description Section */}
        {props.description && (
          <div className="bg-white rounded-lg shadow-sm ring-1 ring-gray-200 p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              About the Book
            </h2>
            <p className="text-gray-700 leading-relaxed">{props.description}</p>
          </div>
        )}

        {/* Safety Section */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-blue-900 mb-2">Safety First</h3>
          <p className="text-blue-800">
            Please read our{" "}
            <Link
              href="/safety-precautions"
              className="font-semibold underline hover:opacity-80"
            >
              safety guidelines
            </Link>{" "}
            before purchasing.
          </p>
        </div>
      </div>
    </div>
  );
}
