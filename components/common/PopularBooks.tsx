"use client";

import { getXataClient } from "@/src/xata";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { PostCard } from "./PostCard";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

interface popularBookProps {
  user: string;
}

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export default function PopularBooks({ user }: popularBookProps) {
  const [popularBooks, setPopularBooks] = useState<any[]>([]);

  // Get popular books (you might want to adjust the sorting criteria based on your needs)

  useEffect(() => {
    async function getBooks() {
      const userRes = await fetch(
        `${baseUrl}/api/database/book/getPopularBooks`
      );
      const bookData = await userRes.json();

      if (bookData.success !== true) {
        console.error("Error:", bookData.error);
        return;
      }

      const popularBooks = bookData.data;

      const enrichedRecords = await Promise.all(
        (popularBooks.records || []).map(async (record: any) => {
          if (record.school_id != null) {
            const schoolRes = await fetch(
              `${baseUrl}/api/database/school/getSchoolById?schoolId=${record.school_id.id}`
            );
            const schoolData = await schoolRes.json();

            if (schoolData.success !== true) {
              console.error("Error:", schoolData.error);
            }

            const schoolInfo = schoolData.data;

            return {
              ...record,
              schoolLabel: schoolInfo?.label || "Unknown School",
            };
          }
          return record;
        })
      );

      setPopularBooks(enrichedRecords);
    }

    getBooks();
  }, []);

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
                postId={`pagepeddle.co.za/search/${book.id}`}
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
