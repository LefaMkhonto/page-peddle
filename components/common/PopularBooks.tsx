"use client";

import { getXataClient } from "@/src/xata";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { PostCard } from "./PostCard";
import { useCallback, useEffect, useState } from "react";

const xata = getXataClient();

interface SearchPageProps {
  user: string;
}

export default function PopularBooks({ user }: SearchPageProps) {
  const [popularBooks, setPopularBooks] = useState<any[]>([]);
  useEffect(() => {
    getBooks();
  }, [getBooks]);
  // Get popular books (you might want to adjust the sorting criteria based on your needs)

  async function getBooks() {
    const popularBooks = await xata.db.Book.sort(
      "xata.createdAt",
      "desc"
    ).getPaginated({
      pagination: { size: 8 },
    });
    const enrichedRecords = await Promise.all(
      (popularBooks.records || []).map(async (record) => {
        if (record.school_id != null) {
          const schoolData = await xata.db.Schools.read(record.school_id);
          return {
            ...record,
            schoolLabel: schoolData?.label || "Unknown School",
          };
        }
      })
    );

    setPopularBooks(enrichedRecords);
  }

  function createCard(record: any) {
    return (
      <PostCard
        key={record.id}
        postId={`search/${record.id}`}
        title={record.name}
        condition={record.condition}
        school={record.schoolLabel}
        price={record.price}
        url={record.picture[0].url}
        bookID={record.id}
        userID={user}
      />
    );
  }

  return (
    <div className="w-full py-8 sm:py-12 bg-gray-50 px-2 sm:px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8 sm:mb-12"
        >
          <h1 className="text-2xl sm:text-3xl text-center font-extrabold">
            <span className="text-green-800">Books</span> we Have
          </h1>

          <p className="mt-2 sm:mt-4 text-sm sm:text-base text-gray-600">
            Discover books that other students have uploaded
          </p>
        </motion.div>

        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mxlg:grid-cols-5 hxlg:grid-cols-6 gap-4 sm:gap-6 md:gap-8">
          {popularBooks.map((book, index) => (
            <motion.div
              key={book.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="hover:shadow-xl transition-shadow duration-300"
            >
              <PostCard
                key={book.id}
                postId={book.id}
                title={book.name}
                condition={book.condition}
                school={book.schoolLabel}
                price={book.price}
                url={book.picture[0].url}
                bookID={book.id}
                userID={user}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
