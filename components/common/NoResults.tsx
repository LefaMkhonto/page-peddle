import Link from "next/link";
import Image from "next/image";
import { Button } from "../ui/button";

interface NoResultsProps {
  page:
    | "search"
    | "wishlist"
    | "boughtBooks"
    | "soldBooks"
    | "chat"
    | "orderedNewBooks"
    | "cartItems"
    | "newBookSearch";
  isbn?: string | null;
  varsity?: string | null;
  search?: string | null;
}

export default function NoResults(props: NoResultsProps) {
  return (
    <div className="w-full flex flex-col space-y-4">
      <div className="flex justify-center items-center">
        <Image
          src={"/CantFind.svg"}
          alt="microscope with question mark in the middle"
          width={230}
          height={96.62}
          className="align-middle justify-self-start"
        />
      </div>
      <div className="align-middle justify-self-end ">
        {props.page === "search" && (
          <div>
            <h1>
              No results found for &apos;{props.isbn}&apos; in &apos;
              {props.varsity}&apos;.
            </h1>
            <h1>Please try again</h1>
          </div>
        )}
        {props.page === "newBookSearch" && (
          <div className="text-center space-y-2">
            <h1>No results found for &apos;{props.search}&apos;.</h1>
            <h1>Please try again</h1>
            <div className="mt-4 pt-4 border-t">
              <p className="text-sm text-gray-600">
                Can&apos;t find your book? If you have the correct ISBN or
                title,
              </p>
              <p className="text-sm text-gray-600">
                email us at{" "}
                <a
                  href="mailto:orders@pagepeddle.co.za"
                  className="text-green-600 hover:text-green-700 underline font-semibold"
                >
                  orders@pagepeddle.co.za
                </a>
              </p>
              <p className="text-sm text-gray-600">
                and we&apos;ll try to find it through our supplier.
              </p>
            </div>
          </div>
        )}
        {props.page === "wishlist" && (
          <div>
            <h1>You currently have no books on your wishlist.</h1>
            <h1>Search for books to add to your wishlist</h1>
          </div>
        )}
        {props.page === "boughtBooks" && (
          <div>
            <h1>You currently have not ordered any books</h1>
            <h1>Search for books to order off of other students</h1>
          </div>
        )}
        {props.page === "orderedNewBooks" && (
          <div>
            <h1>You currently have not ordered any books</h1>
            <h1>Search for books to order new books</h1>
          </div>
        )}
        {props.page === "cartItems" && (
          <div>
            <h1>You currently have no items in your cart</h1>
            <h1>
              Search for new books to add to your cart so you can buy them
            </h1>
          </div>
        )}
        {props.page === "soldBooks" && (
          <div>
            <h1>You currently have not uploaded any books</h1>
            <h1>
              <Link href={"/uploadBooks"}>Upload your book</Link>
            </h1>
          </div>
        )}
        {props.page === "chat" && (
          <div>
            <h1>You dont have any active conversations</h1>
            <h1>
              Order a book through out platform to begin a conversation with a
              seller
            </h1>
          </div>
        )}
      </div>
      <div className="h-[1px] w-full bg-black"></div>
    </div>
  );
}
