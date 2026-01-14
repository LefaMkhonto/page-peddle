"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface NewBookRecord {
  id: string;
  name: string;
  authors: string[] | null;
  isbn: number | null;
  description: string | null;
  price: any;
  pictureUrls: string | null;
  orders?: number | null;
}

interface NewBookCardProps {
  book: NewBookRecord;
}

export function NewBookCard({ book }: NewBookCardProps) {
  const imageSrc = book.pictureUrls || "/images/placeholder.png";
  const authorLine = (book.authors || []).join(", ");

  return (
    <div className="h-full w-full rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition hover:shadow-md">
      <div className="relative mb-3 aspect-[3/4] w-full overflow-hidden rounded-md bg-slate-100">
        <img
          src={imageSrc}
          alt={book.name}
          className="h-full w-full object-cover"
        />
      </div>
      <h3 className="h-14 line-clamp-2 text-sm font-semibold text-slate-900 truncate">
        {book.name}...
      </h3>
      <div className="flex-1"></div>
      <div className="flex flex-col justify-end">
        {authorLine && (
          <p className="line-clamp-1 text-xs text-slate-600">{authorLine}</p>
        )}
        {book.isbn && (
          <p className="text-xs text-slate-500">ISBN: {book.isbn}</p>
        )}
        <Link href={`/new-book-search/${book.id}`}>
          <Button className="mt-2 w-full bg-green-600 hover:bg-green-500">
            <p className="text-base font-bold">R{book.price}</p>
          </Button>
        </Link>
      </div>
    </div>
  );
}
