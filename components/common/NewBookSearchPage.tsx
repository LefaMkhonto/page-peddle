"use client";

import * as React from "react";
import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { NewBookCard } from "@/components/common/NewBookCard";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import CustomNewBookSearchBar from "../custom/customNewBookSearchbar";
import { ChevronLeftCircle } from "lucide-react";
import { SkeletonCard } from "../custom/CustomSkeleton";
import Link from "next/link";
import NoResults from "./NoResults";
import { motion } from "framer-motion";

interface SearchPageProps {
  user?: string;
}

type PageInfo = {
  nextCursor: string | null;
  prevCursor: string | null;
  hasMore: boolean;
};

export default function NewBookSearchPage(props: SearchPageProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const search = searchParams?.get("search");

  const [records, setRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState<number>(() => {
    const p = searchParams?.get("page");
    const parsed = parseInt(p || "1", 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  });
  const [totalPages, setTotalPages] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  const limit = 24;

  // --------------------
  // Fetch First Page
  // --------------------

  const fetchPage = useCallback(async () => {
    setIsLoading(true);

    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      params.set("page", String(page));
      params.set("limit", String(limit));

      const searchRes = await fetch(
        `/api/database/book/getNewBookSearchPage?${params.toString()}`,
      );
      const searchJson = await searchRes.json();

      if (!searchJson.success) return;

      const data = searchJson.data || [];
      setRecords(data);
      setTotalPages(searchJson.totalPages || 0);
      setTotal(searchJson.total || 0);
    } finally {
      setIsLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchPage();
  }, [fetchPage]);

  // Reset to page 1 when the search term changes
  useEffect(() => {
    setPage(1);
  }, [search]);

  const updatePageInUrl = (newPage: number) => {
    const params = new URLSearchParams(window.location.search);
    if (search) params.set("search", search);
    params.set("page", String(newPage));
    router.push(`?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || (totalPages && newPage > totalPages)) return;
    setPage(newPage);
    updatePageInUrl(newPage);
  };

  return (
    <div className="w-full min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-8 sm:py-12">
        <div className="flex items-center justify-between gap-4 mb-8">
          <Link href={"/"}>
            <div className="flex-shrink-0">
              <ChevronLeftCircle
                className="w-12 h-12"
                strokeWidth={2}
                absoluteStrokeWidth={true}
              />
            </div>
          </Link>
          <div className="flex-1 max-w-md">
            <CustomNewBookSearchBar />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8 sm:mb-12"
        >
          <h1 className="text-2xl sm:text-3xl text-center font-extrabold text-slate-900">
            <span className="text-green-800">New Books</span> Search Results
          </h1>
          {search && (
            <p className="mt-2 sm:mt-4 text-sm sm:text-base text-gray-600">
              Results for &quot;{search}&quot;
            </p>
          )}
        </motion.div>

        {isLoading === true && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 justify-center">
            {Array.from({ length: 30 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        )}

        {!isLoading && records.length > 0 && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
              {records.map((book: any, index: number) => (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <NewBookCard book={book} />
                </motion.div>
              ))}
            </div>

            {totalPages > 1 && (
              <Pagination className="my-8">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      className={
                        page <= 1 ? "pointer-events-none opacity-50" : ""
                      }
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageChange(page - 1);
                      }}
                    />
                  </PaginationItem>

                  <PaginationItem>
                    <PaginationLink href="#" isActive size="default">
                      {page}
                    </PaginationLink>
                  </PaginationItem>

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      className={
                        page >= totalPages
                          ? "pointer-events-none opacity-50"
                          : ""
                      }
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageChange(page + 1);
                      }}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </>
        )}

        {!isLoading && records.length === 0 && (
          <NoResults page="newBookSearch" search={search} />
        )}
      </div>
    </div>
  );
}
