"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export type CompletedOrder = {
  id: string;
  booksOrdered: Array<{
    bookId: string;
    name: string;
    isbn: string;
    color: string;
  }>;
  userName: string;
  userSurname: string;
  userEmail: string;
  deliveryLink: string;
  orderDate: string;
  street?: string;
  city?: string;
  town?: string;
  province?: string;
  postalCode?: string;
};

export const completedOrdersColumns: ColumnDef<CompletedOrder>[] = [
  {
    header: "Books Ordered",
    id: "booksOrdered",
    cell: ({ row }) => {
      const books = row.original;

      return (
        <div className="space-y-1">
          {books.booksOrdered.map((book) => {
            return (
              <p key={book.bookId} className={book.color}>
                {book.name} - {book.isbn}
              </p>
            );
          })}
        </div>
      );
    },
  },
  {
    accessorFn: (row) => row.booksOrdered.map((book) => book.name).join(" "),
    id: "bookTitles",
    header: "Book Titles",
    cell: () => null,
  },
  {
    accessorFn: (row) => row.booksOrdered.map((book) => book.isbn).join(" "),
    id: "bookIsbns",
    header: "Book ISBNs",
    cell: () => null,
  },
  { accessorKey: "deliveryLink", header: "Delivery Link" },
  {
    accessorKey: "userName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Customer Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const name = row.original.userName || "";
      const surname = row.original.userSurname || "";
      return <div>{`${name} ${surname}`.trim()}</div>;
    },
  },
  {
    accessorKey: "userEmail",
    header: "Customer Email",
  },
  {
    accessorKey: "orderDate",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Order Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = new Date(row.getValue("orderDate"));
      return (
        <div className="text-sm space-y-1">
          <p>{date.toLocaleDateString()}</p>
          <p>{date.toLocaleTimeString()}</p>
        </div>
      );
    },
  },
  {
    header: "Address",
    id: "address",
    cell: ({ row }) => {
      const street = row.original.street || "";
      const town = row.original.town || "";
      const city = row.original.city || "";
      const province = row.original.province || "";
      const postalCode = row.original.postalCode || "";

      return (
        <div className="text-sm space-y-1">
          <p>{street}</p>
          {town && (
            <p>
              {town}, {city}
            </p>
          )}
          {!town && <p>{city}</p>}
          {province && postalCode && (
            <p>
              {province} {postalCode}
            </p>
          )}
          {!province && postalCode && <p>{postalCode}</p>}
        </div>
      );
    },
  },
];
