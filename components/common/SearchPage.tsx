"use client";

import * as React from "react";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard } from "@/components/common/PostCard";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import CustomSearchBar from "../custom/CustomSearchbar";
import { ChevronLeftCircle } from "lucide-react";
import { SkeletonCard } from "../custom/CustomSkeleton";
import Link from "next/link";
import NoResults from "./NoResults";

interface SearchPageProps {
  user: string;
}

type PageInfo = {
  nextCursor: string | null;
  prevCursor: string | null;
  hasMore: boolean;
};

export default function SearchPage(props: SearchPageProps) {
  const searchParams = useSearchParams();

  const Isbn = searchParams?.get("isbn");
  const School = searchParams?.get("school");

  const [records, setRecords] = useState<any[]>([]);
  const [pageInfo, setPageInfo] = useState<PageInfo | null>(null);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  function createCard(record: any) {
    return (
      <PostCard
        key={record.id}
        postId={record.id}
        title={record.name}
        condition={record.condition}
        school={record.schoolLabel}
        price={record.price}
        url={record.pictureUrls}
        bookID={record.id}
        userID={props.user}
      />
    );
  }

  // --------------------
  // Fetch First Page
  // --------------------

  const fetchFirstPage = useCallback(async () => {
    if (!Isbn || !School) return;

    setIsLoading(true);

    try {
      const schoolRes = await fetch(
        `/api/database/school/getSchoolByValue?School=${School}`
      );
      const schoolJson = await schoolRes.json();

      if (!schoolJson.success) return;

      const id = schoolJson.data.id;
      setSchoolId(id);

      const res = await fetch(
        `/api/database/book/getPagination?isbn=${Isbn}&schoolId=${id}`
      );
      const json = await res.json();

      if (!json.success) return;

      setRecords(
        json.data.map((r: any) => ({
          ...r,
          schoolLabel: schoolJson.data.label,
        }))
      );
      setPageInfo(json.pageInfo);
    } finally {
      setIsLoading(false);
    }
  }, [Isbn, School]);

  useEffect(() => {
    fetchFirstPage();
  }, [fetchFirstPage]);

  // --------------------
  // Next Page
  // --------------------

  // async function nextPage() {
  //   if (!pageInfo?.hasMore || isNavigating || !schoolId) return;

  //   setIsNavigating(true);

  //   try {
  //     const res = await fetch(
  //       `/api/database/book/getPagination?isbn=${Isbn}&schoolId=${schoolId}&pageCursor=${pageInfo.nextCursor}&direction=next`
  //     );
  //     const json = await res.json();

  //     if (!json.success) return;

  //     setRecords(
  //       json.data.map((r: any) => ({
  //         ...r,
  //         schoolLabel: records[0]?.schoolLabel ?? "Unknown School",
  //       }))
  //     );
  //     setPageInfo(json.pageInfo);
  //   } finally {
  //     setIsNavigating(false);
  //   }
  // }

  // --------------------
  // Previous Page
  // --------------------

  // async function previousPage() {
  //   if (!pageInfo?.prevCursor || isNavigating || !schoolId) return;

  //   setIsNavigating(true);

  //   try {
  //     const res = await fetch(
  //       `/api/database/book/getPagination?isbn=${Isbn}&schoolId=${schoolId}&pageCursor=${pageInfo.prevCursor}&direction=previous`
  //     );
  //     const json = await res.json();

  //     if (!json.success) return;

  //     setRecords(
  //       json.data.map((r: any) => ({
  //         ...r,
  //         schoolLabel: records[0]?.schoolLabel ?? "Unknown School",
  //       }))
  //     );
  //     setPageInfo(json.pageInfo);
  //   } finally {
  //     setIsNavigating(false);
  //   }
  // }

  // --------------------
  // Render
  // --------------------

  return (
    <div className="flex min-h-screen flex-col items-center">
      <div className="flex items-center justify-center gap-2 sm:gap-4 md: gap:8 max-w-[700px] w-full px-4">
        <Link href={"/"}>
          <div className="flex-shrink-0">
            <ChevronLeftCircle
              className="w-15 h-15"
              strokeWidth={2}
              absoluteStrokeWidth={true}
            />
          </div>
        </Link>
        <CustomSearchBar />
      </div>
      {isLoading === true && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mxlg:grid-cols-5 hxlg:grid-cols-6 m gap-4 bg-white w-full p-4 justify-center">
          {Array.from({ length: 30 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      )}

      {!isLoading && records.length > 0 && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 w-full">
            {records.map(createCard)}
          </div>
        </>
      )}

      {!isLoading && records.length === 0 && (
        <NoResults page="search" isbn={Isbn} varsity={School} />
      )}
    </div>
  );
}
